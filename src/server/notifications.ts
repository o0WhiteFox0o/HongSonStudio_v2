import nodemailer from 'nodemailer';
import type { Booking, PaymentConfig } from '../types/index.ts';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatVndServer(amount: number): string {
  return `${Math.round(amount).toLocaleString('vi-VN')} ₫`;
}

export function getPaymentConfigFromEnv(): PaymentConfig {
  const bankId = (process.env.VIETQR_BANK_ID || '').trim();
  const accountNo = (process.env.VIETQR_ACCOUNT_NO || '').trim();
  const accountName = (process.env.VIETQR_ACCOUNT_NAME || '').trim();
  const template = (process.env.VIETQR_TEMPLATE || 'compact2').trim() || 'compact2';
  return {
    enabled: Boolean(bankId && accountNo),
    bankId,
    accountNo,
    accountName,
    template
  };
}

export function buildVietQrUrl(config: PaymentConfig, amountVnd: number, addInfo: string): string | null {
  if (!config.enabled) return null;
  const params = new URLSearchParams();
  if (amountVnd > 0) params.set('amount', String(Math.round(amountVnd)));
  if (addInfo) params.set('addInfo', addInfo);
  if (config.accountName) params.set('accountName', config.accountName);
  return `https://img.vietqr.io/image/${encodeURIComponent(config.bankId)}-${encodeURIComponent(config.accountNo)}-${encodeURIComponent(config.template)}.png?${params.toString()}`;
}

export function isTelegramConfigured(): boolean {
  return Boolean((process.env.TELEGRAM_BOT_TOKEN || '').trim() && (process.env.TELEGRAM_CHAT_ID || '').trim());
}

export function isSmtpConfigured(): boolean {
  return Boolean(
    (process.env.SMTP_HOST || '').trim() &&
      (process.env.SMTP_USER || '').trim() &&
      (process.env.SMTP_PASS || '').trim()
  );
}

export async function sendTelegramMessage(htmlMessage: string): Promise<boolean> {
  const token = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = (process.env.TELEGRAM_CHAT_ID || '').trim();
  if (!token || !chatId) return false;

  try {
    const resp = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: htmlMessage,
        parse_mode: 'HTML',
        disable_web_page_preview: true
      }),
      signal: AbortSignal.timeout(8_000)
    });
    if (!resp.ok) {
      const text = await resp.text().catch(() => '');
      console.error('Telegram API trả lỗi:', resp.status, text);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Không thể gửi thông báo Telegram:', err);
    return false;
  }
}

async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  if (!isSmtpConfigured() || !to) return false;

  try {
    const port = parseInt(process.env.SMTP_PORT || '587', 10) || 587;
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST!.trim(),
      port,
      secure: port === 465,
      auth: {
        user: process.env.SMTP_USER!.trim(),
        pass: process.env.SMTP_PASS!.trim()
      }
    });

    const from = (process.env.SMTP_FROM || `Hồng Sơn Studio <${process.env.SMTP_USER!.trim()}>`).trim();
    await transporter.sendMail({ from, to, subject, html });
    return true;
  } catch (err) {
    console.error('Không thể gửi email SMTP:', err);
    return false;
  }
}

export function notifyNewOrder(order: Booking): void {
  const appUrl = (process.env.APP_URL || 'https://hongsonstudio.com').replace(/\/+$/, '');
  const isDigital = order.orderCategory === 'digital' || order.id.startsWith('HS-SO-');
  const title = isDigital ? '🌐 ĐƠN DỊCH VỤ SỐ MỚI' : '🎬 LỊCH HẸN STUDIO MỚI';

  const lines = [
    `<b>${title}</b>`,
    `• Mã đơn: <code>${escapeHtml(order.id)}</code>`,
    `• Khách hàng: <b>${escapeHtml(order.clientName)}</b>`,
    `• SĐT/Zalo: <a href="tel:${escapeHtml(order.phone)}">${escapeHtml(order.phone)}</a>`,
    `• Email: ${escapeHtml(order.email)}`,
    `• Dịch vụ: <b>${escapeHtml(order.packageName)}</b>`,
    `• Tổng tiền: <b>${formatVndServer(order.totalPriceVnd)}</b>`
  ];

  if (order.domainRegistrant?.idNumber) {
    lines.push(
      `• Chủ thể .VN: ${order.domainRegistrant.type === 'organization' ? 'Tổ chức' : 'Cá nhân'} — CCCD/MST: <code>${escapeHtml(order.domainRegistrant.idNumber)}</code>`
    );
  }
  if (order.notes) {
    lines.push(`• Ghi chú: ${escapeHtml(order.notes)}`);
  }
  lines.push(`\n👉 <a href="${appUrl}/#schedule">Mở trang quản lý đơn</a>`);

  void sendTelegramMessage(lines.join('\n'));

  // Optional customer confirmation email
  const paymentConfig = getPaymentConfigFromEnv();
  const qrUrl = buildVietQrUrl(paymentConfig, order.totalPriceVnd, order.id);
  const emailHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #111111;">
      <div style="background: #111111; color: #ffffff; padding: 20px 24px; border-bottom: 3px solid #E31E24;">
        <h2 style="margin: 0; font-size: 18px;">HỒNG SƠN STUDIO — XÁC NHẬN ĐƠN HÀNG</h2>
      </div>
      <div style="padding: 24px; border: 1px solid #e4e4e7; background: #ffffff;">
        <p>Xin chào <strong>${escapeHtml(order.clientName)}</strong>,</p>
        <p>Hồng Sơn Studio đã ghi nhận yêu cầu của bạn với mã hồ sơ <strong>${escapeHtml(order.id)}</strong>.</p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
          <tr><td style="padding: 8px 0; color: #52525b;">Dịch vụ:</td><td style="padding: 8px 0; font-weight: bold; text-align: right;">${escapeHtml(order.packageName)}</td></tr>
          <tr><td style="padding: 8px 0; color: #52525b;">Tổng chi phí:</td><td style="padding: 8px 0; font-weight: bold; color: #E31E24; text-align: right;">${formatVndServer(order.totalPriceVnd)}</td></tr>
        </table>
        ${
          qrUrl && order.totalPriceVnd > 0
            ? `<div style="text-align: center; padding: 16px; background: #fafafa; border: 1px solid #e4e4e7; border-radius: 8px; margin-top: 16px;">
                <p style="margin: 0 0 8px; font-weight: bold;">Quét mã VietQR để thanh toán nhanh</p>
                <img src="${qrUrl}" alt="VietQR ${escapeHtml(order.id)}" style="max-width: 240px; height: auto;" />
                <p style="margin: 8px 0 0; font-size: 13px; color: #52525b;">
                  Ngân hàng: <strong>${escapeHtml(paymentConfig.bankId)}</strong> · STK: <strong>${escapeHtml(paymentConfig.accountNo)}</strong><br/>
                  Nội dung CK: <strong>${escapeHtml(order.id)}</strong>
                </p>
              </div>`
            : ''
        }
        <p style="margin-top: 20px; font-size: 13px; color: #52525b;">
          Hỗ trợ nhanh 24/7 qua Hotline/Zalo: <strong>0907 246 576 - 0778 766 655</strong>.
        </p>
      </div>
    </div>
  `;

  void sendEmail(order.email, `[Hồng Sơn Studio] Xác nhận đơn ${order.id} — ${order.packageName}`, emailHtml);
}

export function notifyPaymentClaimed(order: Booking): void {
  const appUrl = (process.env.APP_URL || 'https://hongsonstudio.com').replace(/\/+$/, '');
  const lines = [
    '<b>💰 KHÁCH BÁO ĐÃ CHUYỂN KHOẢN</b>',
    `• Mã đơn: <code>${escapeHtml(order.id)}</code>`,
    `• Khách hàng: <b>${escapeHtml(order.clientName)}</b> (${escapeHtml(order.phone)})`,
    `• Dịch vụ: ${escapeHtml(order.packageName)}`,
    `• Số tiền: <b>${formatVndServer(order.totalPriceVnd)}</b>`,
    `\n👉 Kiểm tra biến động số dư rồi vào <a href="${appUrl}/#schedule">Quản lý đơn</a> để kích hoạt ngay.`
  ];
  void sendTelegramMessage(lines.join('\n'));
}

export function notifyInetProvisioned(order: Booking): void {
  const lines = [
    '<b>✅ ĐÃ KÍCH HOẠT THÀNH CÔNG TRÊN iNET</b>',
    `• Mã đơn: <code>${escapeHtml(order.id)}</code>`,
    `• Dịch vụ: <b>${escapeHtml(order.packageName)}</b>`,
    `• Khách hàng: ${escapeHtml(order.clientName)} (${escapeHtml(order.phone)})`,
    order.inetProvision?.orderId ? `• Mã iNET: <code>${escapeHtml(order.inetProvision.orderId)}</code>` : ''
  ].filter(Boolean);
  void sendTelegramMessage(lines.join('\n'));

  const emailHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #111111;">
      <div style="background: #111111; color: #ffffff; padding: 20px 24px; border-bottom: 3px solid #E31E24;">
        <h2 style="margin: 0; font-size: 18px;">HỒNG SƠN STUDIO — KÍCH HOẠT DỊCH VỤ THÀNH CÔNG</h2>
      </div>
      <div style="padding: 24px; border: 1px solid #e4e4e7; background: #ffffff;">
        <p>Xin chào <strong>${escapeHtml(order.clientName)}</strong>,</p>
        <p>Đơn hàng <strong>${escapeHtml(order.id)}</strong> (<strong>${escapeHtml(order.packageName)}</strong>) đã được kích hoạt thành công trên hệ thống iNET.</p>
        ${order.inetProvision?.orderId ? `<p>Mã tham chiếu hệ thống: <strong>${escapeHtml(order.inetProvision.orderId)}</strong></p>` : ''}
        <p>Nếu cần hỗ trợ trỏ DNS, cài SSL hoặc cấu hình website/email, vui lòng nhắn Zalo/Hotline <strong>0907 246 576</strong>.</p>
      </div>
    </div>
  `;
  void sendEmail(order.email, `[Hồng Sơn Studio] Đã kích hoạt ${order.packageName} (${order.id})`, emailHtml);
}
