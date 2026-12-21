import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import http from 'http';
import path from 'path';
import crypto from 'crypto';
import fs from 'fs/promises';
import { existsSync } from 'fs';
import { fileURLToPath } from 'url';
import {
  PROJECTS,
  SERVICE_PACKAGES,
  COMMON_ADDONS,
  INITIAL_BOOKINGS,
  GEAR_INVENTORY,
  CLIENT_REVIEWS,
  DIGITAL_SERVICE_PLANS
} from './src/data/mockData.ts';
import type { Booking, BookingStatus, DomainRegistrantInfo, PaymentStatus } from './src/types/index.ts';
import {
  getPaymentConfigFromEnv,
  isSmtpConfigured,
  isTelegramConfigured,
  notifyInetProvisioned,
  notifyNewOrder,
  notifyPaymentClaimed
} from './src/server/notifications.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Parse CLI arguments if passed (e.g. --port 3000)
const portArgIndex = process.argv.indexOf('--port');
const cliPort = portArgIndex !== -1 ? parseInt(process.argv[portArgIndex + 1], 10) : null;
const isProd = process.env.NODE_ENV === 'production';
const PORT = cliPort || (isProd && process.env.PORT ? parseInt(process.env.PORT, 10) : 3000);

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'hongson2026';
const INET_API_KEY = (process.env.INET_API_KEY || '').trim();
const INET_API_BASE = 'https://developers.inet.vn/api/gateway/v1';
const INET_REGISTER_PATH = (process.env.INET_REGISTER_PATH || '/reseller/domains/register').trim() || '/reseller/domains/register';
const MAX_CREWS_PER_DAY = 3;
const VALID_STATUSES: BookingStatus[] = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'];
const VALID_PAYMENT_STATUSES: PaymentStatus[] = ['unpaid', 'customer_paid', 'paid'];
const DEFAULT_DOMAIN_TLDS = ['.vn', '.com', '.com.vn', '.net', '.org', '.studio'];

function sanitizeRegistrant(raw: unknown): DomainRegistrantInfo | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const type = obj.type === 'organization' ? 'organization' : 'individual';
  const idNumber = typeof obj.idNumber === 'string' ? obj.idNumber.trim().slice(0, 40) : '';
  const birthDate = typeof obj.birthDate === 'string' ? obj.birthDate.trim().slice(0, 20) : '';
  const gender = obj.gender === 'F' ? 'F' : obj.gender === 'M' ? 'M' : undefined;
  const address = typeof obj.address === 'string' ? obj.address.trim().slice(0, 200) : '';
  const city = typeof obj.city === 'string' ? obj.city.trim().slice(0, 80) : '';

  if (!idNumber && !birthDate && !address && !city) return undefined;
  return {
    type,
    ...(idNumber ? { idNumber } : {}),
    ...(birthDate ? { birthDate } : {}),
    ...(gender ? { gender } : {}),
    ...(address ? { address } : {}),
    ...(city ? { city } : {})
  };
}

function extractDomainFromBooking(booking: Booking): string | null {
  if (booking.domainName && isValidDomainName(booking.domainName.toLowerCase())) {
    return booking.domainName.toLowerCase();
  }
  if (booking.packageId.startsWith('domain-')) {
    const candidate = booking.packageId.slice('domain-'.length).trim().toLowerCase();
    if (isValidDomainName(candidate)) return candidate;
  }
  return null;
}

// Simple in-memory rate limiter for public domain lookup (30 req / minute per IP)
const domainRateMap = new Map<string, { count: number; resetAt: number }>();
function checkDomainRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = domainRateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    domainRateMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 30) return false;
  entry.count += 1;
  return true;
}

function normalizeDomainAvailability(raw: unknown): 'available' | 'unavailable' | 'unknown' {
  if (raw === true || raw === 'available' || raw === 'AVAILABLE') return 'available';
  if (raw === false || raw === 'unavailable' || raw === 'UNAVAILABLE' || raw === 'registered') return 'unavailable';
  return 'unknown';
}

function isValidDomainName(domain: string): boolean {
  return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(domain);
}

const DATA_DIR = path.resolve(__dirname, 'data');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');

// Active admin session tokens (in-memory session store)
const adminSessions = new Set<string>();

// Persistent bookings store
let bookings: Booking[] = [...INITIAL_BOOKINGS];
const projects = [...PROJECTS];

async function loadBookings(): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    if (existsSync(BOOKINGS_FILE)) {
      const raw = await fs.readFile(BOOKINGS_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        bookings = parsed;
        return;
      }
    }
    await saveBookings();
  } catch (err) {
    console.error('Không thể đọc dữ liệu bookings.json, dùng dữ liệu mặc định:', err);
  }
}

async function saveBookings(): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmpFile = `${BOOKINGS_FILE}.tmp`;
    await fs.writeFile(tmpFile, JSON.stringify(bookings, null, 2), 'utf-8');
    await fs.rename(tmpFile, BOOKINGS_FILE);
  } catch (err) {
    console.error('Không thể lưu dữ liệu bookings.json:', err);
  }
}

function generateBookingId(): string {
  const year = new Date().getFullYear();
  for (let i = 0; i < 10; i++) {
    const code = crypto.randomInt(1000, 9999);
    const id = `HS-${year}-${code}`;
    if (!bookings.some((b) => b.id === id)) {
      return id;
    }
  }
  return `HS-${year}-${Date.now().toString().slice(-6)}`;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[\s().+-]/g, '');
  return /^\d{9,15}$/.test(digits);
}

function isValidDateString(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T00:00:00`);
  return !Number.isNaN(parsed.getTime());
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token || !adminSessions.has(token)) {
    return res.status(401).json({
      success: false,
      message: 'Yêu cầu đăng nhập quản trị viên để truy cập chức năng này.'
    });
  }
  return next();
}

// Security headers & JSON parser
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});
app.use(express.json({ limit: '100kb' }));

// Public API Endpoints
app.get('/api/projects', (req, res) => {
  const { category, mediaType } = req.query;
  let filtered = [...projects];

  if (category && category !== 'all') {
    filtered = filtered.filter((p) => p.category === category);
  }

  if (mediaType && mediaType !== 'all') {
    filtered = filtered.filter((p) => p.mediaType === mediaType || p.mediaType === 'both');
  }

  res.json({ success: true, data: filtered });
});

app.get('/api/projects/:id', (req, res) => {
  const project = projects.find((p) => p.id === req.params.id);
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

app.get('/api/digital-plans', (_req, res) => {
  res.json({ success: true, data: DIGITAL_SERVICE_PLANS });
});

app.get('/api/payment-config', (_req, res) => {
  res.json({ success: true, data: getPaymentConfigFromEnv() });
});

// Create digital infrastructure order (Domain / Hosting / Email / Cloud VPS)
app.post('/api/digital-orders', async (req, res) => {
  const {
    clientName,
    phone,
    email,
    organization,
    serviceType,
    planId,
    domainName,
    billingMonths,
    quotedDomainPriceVnd,
    domainRegistrant,
    notes
  } = req.body ?? {};

  const trimmedName = typeof clientName === 'string' ? clientName.trim() : '';
  const trimmedPhone = typeof phone === 'string' ? phone.trim() : '';
  const trimmedEmail = typeof email === 'string' ? email.trim() : '';

  if (!trimmedName || !trimmedPhone || !trimmedEmail) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng điền đầy đủ Họ tên, Số điện thoại và Email.'
    });
  }

  if (!isValidPhone(trimmedPhone)) {
    return res.status(400).json({
      success: false,
      message: 'Số điện thoại không hợp lệ. Vui lòng nhập 9-15 chữ số.'
    });
  }

  if (!isValidEmail(trimmedEmail)) {
    return res.status(400).json({
      success: false,
      message: 'Địa chỉ Email không hợp lệ.'
    });
  }

  const months = billingMonths === 24 ? 24 : 12;
  const discountRate = months === 24 ? 0.9 : 1;

  let packageId = 'digital-domain';
  let packageName = 'Đăng Ký Tên Miền';
  let basePriceVnd = 0;
  let totalPriceVnd = 0;
  let timeSlot = '12 Tháng';
  let normalizedDomain: string | undefined;

  if (serviceType === 'domain') {
    const cleanDomain = typeof domainName === 'string' ? domainName.trim().toLowerCase() : '';
    if (!cleanDomain || !isValidDomainName(cleanDomain)) {
      return res.status(400).json({
        success: false,
        message: 'Tên miền đăng ký không hợp lệ.'
      });
    }
    const safePrice =
      typeof quotedDomainPriceVnd === 'number' && Number.isFinite(quotedDomainPriceVnd) && quotedDomainPriceVnd > 0
        ? Math.round(quotedDomainPriceVnd)
        : 0;
    normalizedDomain = cleanDomain;
    packageId = `domain-${cleanDomain}`;
    packageName = `Đăng Ký Tên Miền: ${cleanDomain}`;
    basePriceVnd = safePrice;
    totalPriceVnd = safePrice;
    timeSlot = 'Đăng ký 1 năm';
  } else {
    const matchedPlan = DIGITAL_SERVICE_PLANS.find((p) => p.id === planId);
    if (!matchedPlan) {
      return res.status(400).json({
        success: false,
        message: 'Gói dịch vụ số không tồn tại.'
      });
    }
    if (typeof domainName === 'string' && domainName.trim()) {
      normalizedDomain = domainName.trim().toLowerCase();
    }
    packageId = matchedPlan.id;
    packageName = `${matchedPlan.name} (${months} tháng)`;
    basePriceVnd = matchedPlan.priceMonthlyVnd * months;
    totalPriceVnd = Math.round(basePriceVnd * discountRate);
    timeSlot = months === 24 ? 'Chu kỳ 24 tháng (-10%)' : 'Chu kỳ 12 tháng';
  }

  const cleanDomainNote =
    typeof domainName === 'string' && domainName.trim() ? `Tên miền gắn kèm: ${domainName.trim()}. ` : '';
  const userNotes = typeof notes === 'string' ? notes.trim() : '';
  const cleanRegistrant = sanitizeRegistrant(domainRegistrant);

  const newOrder: Booking = {
    id: generateBookingId().replace('HS-', 'HS-SO-'),
    orderCategory: 'digital',
    clientName: trimmedName.slice(0, 120),
    phone: trimmedPhone.slice(0, 30),
    email: trimmedEmail.slice(0, 120),
    organization: (typeof organization === 'string' && organization.trim() ? organization.trim() : 'Cá nhân').slice(0, 150),
    eventType: 'Dịch Vụ Số & Hạ Tầng iNET',
    packageId,
    packageName,
    ...(normalizedDomain ? { domainName: normalizedDomain } : {}),
    billingMonths: months,
    eventDate: new Date().toISOString().split('T')[0],
    timeSlot,
    location: 'Triển khai trực tuyến (Hệ thống iNET)',
    guestCount: 1,
    selectedAddons: [],
    basePriceVnd,
    totalPriceVnd,
    notes: `${cleanDomainNote}${userNotes}`.trim().slice(0, 1000),
    status: 'pending',
    paymentStatus: 'unpaid',
    ...(cleanRegistrant ? { domainRegistrant: cleanRegistrant } : {}),
    inetProvision: {
      status: 'not_started',
      ...(normalizedDomain ? { domainName: normalizedDomain } : {})
    },
    createdAt: new Date().toISOString(),
    crewAssigned: {
      dp: 'Nguyễn Hồng Sơn (Phụ trách Hạ tầng)',
      leadCamera: 'Team Hệ thống & Cloud',
      leadEditor: 'iNET Reseller Portal'
    }
  };

  bookings.unshift(newOrder);
  await saveBookings();
  notifyNewOrder(newOrder);

  res.status(201).json({
    success: true,
    message: 'Gửi yêu cầu đăng ký dịch vụ số thành công! Quét mã VietQR để thanh toán và kích hoạt nhanh.',
    data: newOrder
  });
});

// Public endpoint: customer clicks "Tôi đã chuyển khoản"
app.post('/api/orders/:id/payment-claimed', async (req, res) => {
  const { id } = req.params;
  const booking = bookings.find((b) => b.id === id);
  if (!booking) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy mã đơn hàng.' });
  }
  if (booking.status === 'cancelled') {
    return res.status(400).json({ success: false, message: 'Đơn hàng này đã bị huỷ.' });
  }
  if (booking.paymentStatus !== 'paid') {
    booking.paymentStatus = 'customer_paid';
    booking.paymentClaimedAt = new Date().toISOString();
    await saveBookings();
    notifyPaymentClaimed(booking);
  }
  res.json({
    success: true,
    message: 'Đã ghi nhận thông báo chuyển khoản! Kỹ thuật viên sẽ kiểm tra và kích hoạt ngay.',
    data: { id: booking.id, paymentStatus: booking.paymentStatus, paymentClaimedAt: booking.paymentClaimedAt }
  });
});

// Check date availability (public, no PII exposed)
app.get('/api/availability', (req, res) => {
  const { date } = req.query;
  if (!date || typeof date !== 'string' || !isValidDateString(date)) {
    return res.status(400).json({ success: false, message: 'Ngày kiểm tra không hợp lệ (YYYY-MM-DD)' });
  }

  const existingOnDate = bookings.filter((b) => b.eventDate === date && b.status !== 'cancelled');
  const availableCrews = Math.max(0, MAX_CREWS_PER_DAY - existingOnDate.length);

  res.json({
    success: true,
    date,
    totalCrews: MAX_CREWS_PER_DAY,
    bookedCrews: existingOnDate.length,
    availableCrews,
    isAvailable: availableCrews > 0
  });
});

// Create new appointment booking (server-side pricing & validation)
app.post('/api/bookings', async (req, res) => {
  const {
    clientName,
    phone,
    email,
    organization,
    packageId,
    eventDate,
    timeSlot,
    location,
    guestCount,
    selectedAddons,
    notes
  } = req.body ?? {};

  const trimmedName = typeof clientName === 'string' ? clientName.trim() : '';
  const trimmedPhone = typeof phone === 'string' ? phone.trim() : '';
  const trimmedEmail = typeof email === 'string' ? email.trim() : '';
  const trimmedLocation = typeof location === 'string' ? location.trim() : '';
  const trimmedDate = typeof eventDate === 'string' ? eventDate.trim() : '';

  if (!trimmedName || !trimmedPhone || !trimmedEmail || !trimmedDate || !trimmedLocation) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng cung cấp đầy đủ thông tin: Tên, Số điện thoại, Email, Ngày sự kiện và Địa điểm.'
    });
  }

  if (!isValidPhone(trimmedPhone)) {
    return res.status(400).json({
      success: false,
      message: 'Số điện thoại không hợp lệ. Vui lòng nhập 9-15 chữ số.'
    });
  }

  if (!isValidEmail(trimmedEmail)) {
    return res.status(400).json({
      success: false,
      message: 'Địa chỉ Email không hợp lệ.'
    });
  }

  if (!isValidDateString(trimmedDate)) {
    return res.status(400).json({
      success: false,
      message: 'Định dạng ngày dự kiến không hợp lệ.'
    });
  }

  const todayStr = new Date().toISOString().split('T')[0];
  if (trimmedDate < todayStr) {
    return res.status(400).json({
      success: false,
      message: 'Ngày dự kiến không thể nằm trong quá khứ.'
    });
  }

  const existingOnDate = bookings.filter((b) => b.eventDate === trimmedDate && b.status !== 'cancelled');
  if (existingOnDate.length >= MAX_CREWS_PER_DAY) {
    return res.status(409).json({
      success: false,
      message: 'Ngày này đã kín toàn bộ 3 ekip chính. Vui lòng chọn ngày khác hoặc gọi hotline 0907 246 576.'
    });
  }

  // Server-side authoritative pricing lookup
  const matchedPackage = SERVICE_PACKAGES.find((p) => p.id === packageId) || SERVICE_PACKAGES[0];
  const requestedAddonIds: string[] = Array.isArray(selectedAddons)
    ? selectedAddons
        .map((a: unknown) => (typeof a === 'string' ? a : (a as { id?: string })?.id))
        .filter((id): id is string => typeof id === 'string')
    : [];

  const uniqueAddonIds = Array.from(new Set(requestedAddonIds));
  const verifiedAddons = uniqueAddonIds
    .map((id) => COMMON_ADDONS.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a))
    .map((a) => ({ id: a.id, name: a.name, priceVnd: a.priceVnd }));

  const basePriceVnd = matchedPackage.priceVnd;
  const addonsTotalVnd = verifiedAddons.reduce((sum, a) => sum + a.priceVnd, 0);
  const totalPriceVnd = basePriceVnd + addonsTotalVnd;

  const parsedGuestCount = Number(guestCount);
  const safeGuestCount = Number.isFinite(parsedGuestCount) && parsedGuestCount > 0 ? Math.min(10000, Math.round(parsedGuestCount)) : 100;

  const newBooking: Booking = {
    id: generateBookingId(),
    orderCategory: 'studio',
    clientName: trimmedName.slice(0, 120),
    phone: trimmedPhone.slice(0, 30),
    email: trimmedEmail.slice(0, 120),
    organization: (typeof organization === 'string' && organization.trim() ? organization.trim() : 'Cá nhân').slice(0, 150),
    eventType: matchedPackage.name,
    packageId: matchedPackage.id,
    packageName: matchedPackage.name,
    eventDate: trimmedDate,
    timeSlot: typeof timeSlot === 'string' && timeSlot.trim() ? timeSlot.trim().slice(0, 80) : '08:00 - 20:00 (Trọn Ngày)',
    location: trimmedLocation.slice(0, 250),
    guestCount: safeGuestCount,
    selectedAddons: verifiedAddons,
    basePriceVnd,
    totalPriceVnd,
    notes: typeof notes === 'string' ? notes.trim().slice(0, 1000) : '',
    status: 'pending',
    paymentStatus: 'unpaid',
    createdAt: new Date().toISOString(),
    crewAssigned: {
      dp: 'Nguyễn Hồng Sơn (Chờ duyệt phân công)',
      leadCamera: 'Lê Hoàng Long',
      leadEditor: 'Đỗ Hải Đăng'
    }
  };

  bookings.unshift(newBooking);
  await saveBookings();
  notifyNewOrder(newBooking);

  res.status(201).json({
    success: true,
    message: 'Đặt lịch hẹn thành công! Ekip Hồng Sơn Studio sẽ liên hệ xác nhận trong vòng 30 phút.',
    data: newBooking
  });
});

// Admin Authentication
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body ?? {};
  if (typeof password !== 'string' || password !== ADMIN_PASSWORD) {
    return res.status(401).json({
      success: false,
      message: 'Mật khẩu quản trị không chính xác.'
    });
  }
  const token = crypto.randomBytes(24).toString('hex');
  adminSessions.add(token);
  res.json({ success: true, token });
});

app.post('/api/admin/logout', requireAdmin, (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.slice(7).trim();
  adminSessions.delete(token);
  res.json({ success: true });
});

// Protected Admin Endpoints
app.get('/api/bookings', requireAdmin, (_req, res) => {
  res.json({ success: true, data: bookings });
});

app.patch('/api/bookings/:id/status', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { status, crewAssigned } = req.body ?? {};

  const bookingIndex = bookings.findIndex((b) => b.id === id);
  if (bookingIndex === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy lịch hẹn' });
  }

  if (status !== undefined) {
    if (typeof status !== 'string' || !VALID_STATUSES.includes(status as BookingStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Trạng thái cập nhật không hợp lệ.'
      });
    }
    bookings[bookingIndex].status = status as BookingStatus;
  }

  if (crewAssigned && typeof crewAssigned === 'object') {
    bookings[bookingIndex].crewAssigned = {
      ...bookings[bookingIndex].crewAssigned,
      dp: typeof crewAssigned.dp === 'string' ? crewAssigned.dp.slice(0, 120) : bookings[bookingIndex].crewAssigned?.dp,
      leadCamera:
        typeof crewAssigned.leadCamera === 'string'
          ? crewAssigned.leadCamera.slice(0, 120)
          : bookings[bookingIndex].crewAssigned?.leadCamera,
      leadEditor:
        typeof crewAssigned.leadEditor === 'string'
          ? crewAssigned.leadEditor.slice(0, 120)
          : bookings[bookingIndex].crewAssigned?.leadEditor
    };
  }

  await saveBookings();

  res.json({
    success: true,
    message: 'Cập nhật trạng thái thành công',
    data: bookings[bookingIndex]
  });
});

app.patch('/api/bookings/:id/payment', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { paymentStatus } = req.body ?? {};
  const bookingIndex = bookings.findIndex((b) => b.id === id);
  if (bookingIndex === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy hồ sơ.' });
  }
  if (typeof paymentStatus !== 'string' || !VALID_PAYMENT_STATUSES.includes(paymentStatus as PaymentStatus)) {
    return res.status(400).json({ success: false, message: 'Trạng thái thanh toán không hợp lệ.' });
  }

  bookings[bookingIndex].paymentStatus = paymentStatus as PaymentStatus;
  if (paymentStatus === 'paid') {
    bookings[bookingIndex].paidAt = new Date().toISOString();
    if (bookings[bookingIndex].status === 'pending') {
      bookings[bookingIndex].status = 'confirmed';
    }
  }
  await saveBookings();

  res.json({
    success: true,
    message: 'Cập nhật trạng thái thanh toán thành công.',
    data: bookings[bookingIndex]
  });
});

app.delete('/api/bookings/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const bookingIndex = bookings.findIndex((b) => b.id === id);
  if (bookingIndex === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy hồ sơ để xoá.' });
  }
  const [removed] = bookings.splice(bookingIndex, 1);
  await saveBookings();
  res.json({ success: true, message: `Đã xoá hồ sơ ${removed.id}.` });
});

// Admin: Get live reseller price quote from iNET before activating a domain
app.get('/api/admin/inet/quote', requireAdmin, async (req, res) => {
  if (!INET_API_KEY) {
    return res.status(503).json({ success: false, message: 'Chưa cấu hình INET_API_KEY trên máy chủ.' });
  }
  const domain = typeof req.query.domain === 'string' ? req.query.domain.trim().toLowerCase() : '';
  const period = Math.max(1, Math.min(10, parseInt(String(req.query.period || '1'), 10) || 1));
  if (!isValidDomainName(domain)) {
    return res.status(400).json({ success: false, message: 'Tên miền báo giá không hợp lệ.' });
  }

  try {
    const url = `${INET_API_BASE}/reseller/prices/quote?serviceType=domain&action=register&name=${encodeURIComponent(domain)}&period=${period}`;
    const resp = await fetch(url, {
      headers: {
        Authorization: `Bearer ${INET_API_KEY}`,
        'Content-Type': 'application/json'
      },
      signal: AbortSignal.timeout(12_000)
    });
    const json = (await resp.json().catch(() => ({}))) as Record<string, unknown>;
    if (!resp.ok || json.success === false) {
      return res.status(resp.ok ? 400 : resp.status).json({
        success: false,
        message: String(json.message || json.error || 'Không lấy được báo giá đại lý từ iNET.'),
        raw: json
      });
    }
    return res.json({ success: true, domain, period, data: json.data ?? json });
  } catch (err) {
    console.error('Lỗi gọi iNET reseller quote:', err);
    return res.status(502).json({ success: false, message: 'Không thể kết nối hệ thống báo giá iNET.' });
  }
});

// Admin: 1-click provision domain order via iNET Reseller API
app.post('/api/admin/orders/:id/provision-inet', requireAdmin, async (req, res) => {
  if (!INET_API_KEY) {
    return res.status(503).json({ success: false, message: 'Chưa cấu hình INET_API_KEY trên máy chủ.' });
  }

  const { id } = req.params;
  const bookingIndex = bookings.findIndex((b) => b.id === id);
  if (bookingIndex === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng.' });
  }

  const booking = bookings[bookingIndex];
  const domain = extractDomainFromBooking(booking);
  if (!domain) {
    return res.status(400).json({
      success: false,
      message: 'Đơn hàng này không phải đơn đăng ký tên miền. Vui lòng triển khai gói Hosting/VPS trên cổng iNET.'
    });
  }

  if (booking.inetProvision?.status === 'success') {
    return res.status(409).json({
      success: false,
      message: `Tên miền ${domain} đã được kích hoạt trước đó (${booking.inetProvision.orderId || 'thành công'}).`,
      data: booking
    });
  }

  const updatedRegistrant = sanitizeRegistrant(req.body?.domainRegistrant) || booking.domainRegistrant;
  if (updatedRegistrant) {
    booking.domainRegistrant = updatedRegistrant;
  }

  const isVnDomain = domain.endsWith('.vn');
  if (isVnDomain && (!updatedRegistrant?.idNumber || !updatedRegistrant?.address)) {
    return res.status(400).json({
      success: false,
      message: 'Tên miền .vn yêu cầu tối thiểu Số CCCD/MST và Địa chỉ chủ thể trước khi kích hoạt trên iNET.'
    });
  }

  const period = booking.billingMonths === 24 ? 2 : 1;
  const registerUrl = `${INET_API_BASE}${INET_REGISTER_PATH.startsWith('/') ? '' : '/'}${INET_REGISTER_PATH}`;

  booking.inetProvision = {
    ...(booking.inetProvision || {}),
    status: 'processing',
    domainName: domain
  };
  await saveBookings();

  const payload = {
    name: domain,
    domainName: domain,
    period,
    contacts: {
      registrant: {
        name: booking.clientName,
        organization: booking.organization || booking.clientName,
        email: booking.email,
        phone: booking.phone,
        type: updatedRegistrant?.type || 'individual',
        idNumber: updatedRegistrant?.idNumber || '',
        birthDate: updatedRegistrant?.birthDate || '',
        gender: updatedRegistrant?.gender || 'M',
        address: updatedRegistrant?.address || 'Cần Thơ, Việt Nam',
        city: updatedRegistrant?.city || 'Cần Thơ',
        country: 'VN'
      }
    }
  };

  try {
    const resp = await fetch(registerUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${INET_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(20_000)
    });

    const json = (await resp.json().catch(() => ({}))) as {
      success?: boolean;
      message?: string;
      error?: string;
      data?: { id?: string; orderId?: string; domainId?: string };
    };

    if (!resp.ok || json.success === false) {
      const errMsg = json.message || json.error || `iNET trả mã lỗi HTTP ${resp.status}.`;
      booking.inetProvision = {
        status: 'failed',
        domainName: domain,
        message: errMsg,
        provisionedAt: new Date().toISOString()
      };
      await saveBookings();
      return res.status(resp.ok ? 400 : resp.status).json({
        success: false,
        message: `Kích hoạt iNET chưa thành công: ${errMsg}`,
        data: booking
      });
    }

    const refId = String(json.data?.orderId || json.data?.domainId || json.data?.id || 'INET-OK');
    booking.inetProvision = {
      status: 'success',
      domainName: domain,
      orderId: refId,
      message: 'Đã đăng ký tên miền thành công qua iNET Reseller API.',
      provisionedAt: new Date().toISOString()
    };
    booking.status = 'completed';
    if (booking.paymentStatus !== 'paid') {
      booking.paymentStatus = 'paid';
      booking.paidAt = new Date().toISOString();
    }
    await saveBookings();
    notifyInetProvisioned(booking);

    return res.json({
      success: true,
      message: `Kích hoạt thành công tên miền ${domain} trên iNET!`,
      data: booking
    });
  } catch (err) {
    console.error('Lỗi gọi API kích hoạt iNET:', err);
    booking.inetProvision = {
      status: 'failed',
      domainName: domain,
      message: 'Không thể kết nối đến iNET API Gateway.',
      provisionedAt: new Date().toISOString()
    };
    await saveBookings();
    return res.status(502).json({
      success: false,
      message: 'Lỗi kết nối đến máy chủ iNET khi kích hoạt tên miền.',
      data: booking
    });
  }
});

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    port: PORT,
    env: isProd ? 'production' : 'development',
    inetConfigured: Boolean(INET_API_KEY),
    telegramConfigured: isTelegramConfigured(),
    vietqrConfigured: getPaymentConfigFromEnv().enabled,
    smtpConfigured: isSmtpConfigured()
  });
});

// Public iNET Domain Availability Check (read-only, free API)
app.post('/api/domain/check', async (req, res) => {
  const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
  if (!checkDomainRateLimit(clientIp)) {
    return res.status(429).json({
      success: false,
      message: 'Bạn thao tác quá nhanh. Vui lòng thử lại sau 1 phút.'
    });
  }

  if (!INET_API_KEY) {
    return res.status(503).json({
      success: false,
      configured: false,
      message: 'Chưa cấu hình INET_API_KEY trên máy chủ.'
    });
  }

  const rawQuery = typeof req.body?.query === 'string' ? req.body.query : '';
  const cleaned = rawQuery
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/.*$/, '')
    .replace(/\s+/g, '');

  if (!cleaned) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng nhập tên miền cần kiểm tra.'
    });
  }

  const requestedTlds = Array.isArray(req.body?.tlds)
    ? req.body.tlds.filter((t: unknown): t is string => typeof t === 'string' && /^\.[a-z0-9.-]{2,15}$/.test(t))
    : DEFAULT_DOMAIN_TLDS;

  const baseLabel = cleaned.split('.')[0].replace(/[^a-z0-9-]/g, '');
  if (!baseLabel || baseLabel.length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Tên miền không hợp lệ. Vui lòng nhập ít nhất 2 ký tự (chữ cái, số hoặc dấu gạch ngang).'
    });
  }

  const candidates: string[] = [];
  if (cleaned.includes('.') && isValidDomainName(cleaned)) {
    candidates.push(cleaned);
  }
  for (const tld of requestedTlds) {
    const d = `${baseLabel}${tld}`;
    if (isValidDomainName(d) && !candidates.includes(d)) {
      candidates.push(d);
    }
    if (candidates.length >= 6) break;
  }

  if (candidates.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Định dạng tên miền không hợp lệ.'
    });
  }

  const checkSingle = async (domain: string) => {
    try {
      const resp = await fetch(`${INET_API_BASE}/domain/check-available?domain=${encodeURIComponent(domain)}`, {
        headers: {
          Authorization: `Bearer ${INET_API_KEY}`,
          'Content-Type': 'application/json'
        },
        signal: AbortSignal.timeout(10_000)
      });
      const json = (await resp.json()) as {
        success?: boolean;
        data?: { domainName?: string; domain?: string; available?: unknown; status?: unknown };
      };
      const status = normalizeDomainAvailability(json?.data?.available ?? json?.data?.status);
      return { domain, available: status === 'available', status };
    } catch {
      return { domain, available: false, status: 'unknown' as const };
    }
  };

  try {
    const bulkResp = await fetch(`${INET_API_BASE}/domain/bulk-check-available`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${INET_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ domains: candidates }),
      signal: AbortSignal.timeout(12_000)
    });

    if (bulkResp.ok) {
      const bulkJson = (await bulkResp.json()) as {
        success?: boolean;
        data?: { results?: Array<Record<string, unknown>> } | Array<Record<string, unknown>>;
      };

      if (bulkJson?.success) {
        const rawList = Array.isArray(bulkJson.data)
          ? bulkJson.data
          : Array.isArray(bulkJson.data?.results)
          ? bulkJson.data.results
          : [];

        const byDomain = new Map<
          string,
          {
            domain: string;
            available: boolean;
            status: 'available' | 'unavailable' | 'unknown';
            priceVnd?: number;
            originalPriceVnd?: number;
          }
        >();

        for (const obj of rawList) {
          const domain = String(obj.name || obj.domainName || obj.domain || '').toLowerCase();
          if (!domain) continue;
          const status = normalizeDomainAvailability(obj.availability ?? obj.available ?? obj.status);
          const fee = typeof obj.fee === 'number' && obj.fee > 0 ? obj.fee : undefined;
          const feeOrigin = typeof obj.feeOrigin === 'number' && obj.feeOrigin > 0 ? obj.feeOrigin : undefined;
          byDomain.set(domain, {
            domain,
            available: status === 'available',
            status,
            priceVnd: fee,
            originalPriceVnd: feeOrigin
          });
        }

        // iNET bulk-check-available returns available domains in data.results; omitted domains are already registered
        const ordered = candidates.map(
          (d) =>
            byDomain.get(d) || {
              domain: d,
              available: false,
              status: 'unavailable' as const
            }
        );
        return res.json({ success: true, data: ordered });
      }
    }

    // Fallback to parallel single-domain checks
    const fallbackResults = await Promise.all(candidates.map(checkSingle));
    return res.json({ success: true, data: fallbackResults });
  } catch (err) {
    console.error('Lỗi gọi iNET domain check:', err);
    return res.status(502).json({
      success: false,
      message: 'Không thể kết nối đến hệ thống kiểm tra tên miền iNET. Vui lòng thử lại sau.'
    });
  }
});

// Public iNET WHOIS Lookup (read-only, free API)
app.get('/api/domain/whois/:domain', async (req, res) => {
  const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
  if (!checkDomainRateLimit(clientIp)) {
    return res.status(429).json({
      success: false,
      message: 'Bạn thao tác quá nhanh. Vui lòng thử lại sau 1 phút.'
    });
  }

  if (!INET_API_KEY) {
    return res.status(503).json({
      success: false,
      configured: false,
      message: 'Chưa cấu hình INET_API_KEY trên máy chủ.'
    });
  }

  const domain = String(req.params.domain || '').trim().toLowerCase();
  if (!isValidDomainName(domain)) {
    return res.status(400).json({
      success: false,
      message: 'Tên miền tra cứu WHOIS không hợp lệ.'
    });
  }

  try {
    const resp = await fetch(`${INET_API_BASE}/domain/whois/${encodeURIComponent(domain)}`, {
      headers: {
        Authorization: `Bearer ${INET_API_KEY}`,
        'Content-Type': 'application/json'
      },
      signal: AbortSignal.timeout(12_000)
    });
    const json = (await resp.json()) as { success?: boolean; data?: unknown; error?: string; message?: string };
    if (!resp.ok || json.success === false) {
      return res.status(resp.ok ? 404 : resp.status).json({
        success: false,
        message: json.error || json.message || 'Không tìm thấy thông tin WHOIS cho tên miền này.'
      });
    }
    return res.json({ success: true, data: json.data ?? json });
  } catch (err) {
    console.error('Lỗi gọi iNET WHOIS:', err);
    return res.status(502).json({
      success: false,
      message: 'Không thể kết nối hệ thống WHOIS iNET.'
    });
  }
});

// Server setup with Vite integration
async function startServer() {
  await loadBookings();
  const httpServer = http.createServer(app);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: { server: httpServer },
        hmr: process.env.DISABLE_HMR !== 'true',
        ws: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer }
      },
      appType: 'spa'
    });
    app.use(vite.middlewares);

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
    app.use(
      express.static(distPath, {
        maxAge: '7d',
        index: false
      })
    );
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
