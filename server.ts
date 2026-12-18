import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { PROJECTS, SERVICE_PACKAGES, INITIAL_BOOKINGS, GEAR_INVENTORY, CLIENT_REVIEWS } from './src/data/mockData.ts';
import type { Booking } from './src/types/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Parse CLI arguments if passed (e.g. --port 3000)
const portArgIndex = process.argv.indexOf('--port');
const cliPort = portArgIndex !== -1 ? parseInt(process.argv[portArgIndex + 1], 10) : null;
const isProd = process.env.NODE_ENV === 'production';
// Cloud Run sets PORT=8080 in dev containers too, but AI Studio expects dev server strictly on 3000
const PORT = cliPort || (isProd && process.env.PORT ? parseInt(process.env.PORT, 10) : 3000);

app.use(express.json());

// In-memory data store with seeded initial items
let bookings: Booking[] = [...INITIAL_BOOKINGS];
let projects = [...PROJECTS];

// API Endpoints
app.get('/api/projects', (req, res) => {
  const { category, mediaType } = req.query;
  let filtered = [...projects];

  if (category && category !== 'all') {
    filtered = filtered.filter(p => p.category === category);
  }

  if (mediaType && mediaType !== 'all') {
    filtered = filtered.filter(p => p.mediaType === mediaType || p.mediaType === 'both');
  }

  res.json({ success: true, data: filtered });
});

app.get('/api/projects/:id', (req, res) => {
  const project = projects.find(p => p.id === req.params.id);
  if (!project) {
    return res.status(404).json({ success: false, message: 'Dự án không tồn tại' });
  }
  res.json({ success: true, data: project });
});

app.get('/api/services', (_req, res) => {
  res.json({ success: true, data: SERVICE_PACKAGES });
});

app.get('/api/gear', (_req, res) => {
  res.json({ success: true, data: GEAR_INVENTORY });
});

app.get('/api/reviews', (_req, res) => {
  res.json({ success: true, data: CLIENT_REVIEWS });
});

app.get('/api/bookings', (_req, res) => {
  res.json({ success: true, data: bookings });
});

// Check date availability
app.get('/api/availability', (req, res) => {
  const { date } = req.query;
  if (!date || typeof date !== 'string') {
    return res.status(400).json({ success: false, message: 'Thiếu thông số ngày' });
  }

  const existingOnDate = bookings.filter(b => b.eventDate === date && b.status !== 'cancelled');
  const maxCrews = 3; // Studio can handle up to 3 crews per day
  const availableCrews = Math.max(0, maxCrews - existingOnDate.length);

  res.json({
    success: true,
    date,
    totalCrews: maxCrews,
    bookedCrews: existingOnDate.length,
    availableCrews,
    isAvailable: availableCrews > 0
  });
});

// Create new appointment booking
app.post('/api/bookings', (req, res) => {
  const {
    clientName,
    phone,
    email,
    organization,
    eventType,
    packageId,
    packageName,
    eventDate,
    timeSlot,
    location,
    guestCount,
    selectedAddons,
    basePriceVnd,
    totalPriceVnd,
    notes
  } = req.body;

  if (!clientName || !phone || !email || !eventDate || !location) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng cung cấp đầy đủ thông tin: Tên, Số điện thoại, Email, Ngày sự kiện và Địa điểm.'
    });
  }

  const randCode = Math.floor(1000 + Math.random() * 9000);
  const newBooking: Booking = {
    id: `HS-2026-${randCode}`,
    clientName,
    phone,
    email,
    organization: organization || 'Cá nhân',
    eventType: eventType || 'Sự Kiện & Thiết Kế',
    packageId: packageId || 'custom',
    packageName: packageName || 'Gói Tuỳ Chỉnh',
    eventDate,
    timeSlot: timeSlot || '08:00 - 20:00',
    location,
    guestCount: Number(guestCount) || 100,
    selectedAddons: selectedAddons || [],
    basePriceVnd: Number(basePriceVnd) || 0,
    totalPriceVnd: Number(totalPriceVnd) || 0,
    notes: notes || '',
    status: 'pending',
    createdAt: new Date().toISOString(),
    crewAssigned: {
      dp: 'Nguyễn Hồng Sơn (Chờ duyệt phân công)',
      leadCamera: 'Lê Hoàng Long',
      leadEditor: 'Đỗ Hải Đăng'
    }
  };

  bookings.unshift(newBooking);

  res.status(201).json({
    success: true,
    message: 'Đặt lịch hẹn thành công! Ekip Hồng Sơn Studio sẽ liên hệ xác nhận trong vòng 30 phút.',
    data: newBooking
  });
});

// Update booking status
app.patch('/api/bookings/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, crewAssigned } = req.body;

  const bookingIndex = bookings.findIndex(b => b.id === id);
  if (bookingIndex === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy lịch hẹn' });
  }

  if (status) {
    bookings[bookingIndex].status = status;
  }
  if (crewAssigned) {
    bookings[bookingIndex].crewAssigned = {
      ...bookings[bookingIndex].crewAssigned,
      ...crewAssigned
    };
  }

  res.json({
    success: true,
    message: 'Cập nhật trạng thái thành công',
    data: bookings[bookingIndex]
  });
});

// Server setup with Vite integration
async function startServer() {
  const httpServer = http.createServer(app);

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', port: PORT });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const fs = await import('fs/promises');
    const vite = await createViteServer({
      server: {
        middlewareMode: { server: httpServer },
        hmr: process.env.DISABLE_HMR !== 'true',
        ws: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer }
      },
      appType: 'spa'
    });
    app.use(vite.middlewares);

    // Fallback for HTML delivery and client-side routing
    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      if (url.startsWith('/api')) {
        return next();
      }
      try {
        let template = await fs.readFile(path.resolve(__dirname, 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, () => {
    console.log(`Hồng Sơn Studio server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
