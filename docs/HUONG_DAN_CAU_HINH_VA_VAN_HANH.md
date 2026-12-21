# Hướng Dẫn Cấu Hình & Vận Hành Hệ Thống Đơn Hàng — Hồng Sơn Studio

Tài liệu này hướng dẫn cấu hình các biến môi trường và vận hành luồng đặt đơn tự động trên `https://hongsonstudio.com` (Thông báo Telegram/Email, Thanh toán VietQR, và Kích hoạt tên miền 1-click qua iNET Reseller API).

---

## 1. Luồng xử lý đơn hàng

1. **Khách hàng đặt đơn** tại `/dich-vu-so` (Tên miền / Hosting / Email / Cloud VPS) hoặc form đặt lịch Studio ở trang chủ:
   - Form tối giản 3 trường bắt buộc (**Họ tên, SĐT/Zalo, Email**). Riêng tên miền `.vn` sẽ tự hiện thêm mục **Thông tin chủ thể** (CCCD/MST, ngày sinh, địa chỉ) để khách điền 1 lần duy nhất.
   - Hệ thống lưu đơn vào `/www/wwwroot/hongsonstudio.com/data/bookings.json` và bắn tin nhắn **Telegram** (kèm email xác nhận nếu bật SMTP).
2. **Khách thanh toán qua VietQR**:
   - Ngay sau khi bấm đặt đơn, màn hình hiển thị **mã QR chuyển khoản VietQR** đã điền sẵn số tiền và nội dung chuyển khoản là mã đơn (VD: `HS-SO-2026-2910`).
   - Khi khách bấm **"Tôi Đã Chuyển Khoản"**, hệ thống đổi trạng thái thanh toán sang `Khách báo CK` và bắn thêm tin báo **Telegram** để admin kiểm tra số dư ngân hàng.
3. **Admin duyệt & kích hoạt trên iNET**:
   - Mở `https://hongsonstudio.com` → bấm **LỊCH HẸN** → đăng nhập bằng `ADMIN_PASSWORD`.
   - Kiểm tra biến động số dư → bấm **Đã Nhận Tiền**.
   - Với đơn tên miền: bấm **Xem Giá Đại Lý** (tùy chọn) → bấm **Kích Hoạt iNET** để gọi API iNET đăng ký tên miền thật (hệ thống có hộp thoại xác nhận trước khi trừ số dư ví đại lý).

---

## 2. Chuẩn bị thông số cấu hình

### A. Thông báo Telegram (Khuyên dùng — miễn phí, tức thì)
1. Mở Telegram, tìm **@BotFather** → gửi `/newbot` → đặt tên bot (VD: `HongSonStudio Bot`) và username (VD: `hongsonstudio_order_bot`).
2. Copy mã token dạng `123456789:ABCdef...` → điền vào `TELEGRAM_BOT_TOKEN`.
3. Mở chat với bot vừa tạo và bấm **Start** (hoặc thêm bot vào nhóm nhận đơn của team).
4. Tìm **@userinfobot** (hoặc mở `https://api.telegram.org/bot<TOKEN>/getUpdates` sau khi nhắn 1 tin cho bot) để lấy `id` số (nhóm sẽ có dấu `-` ở đầu) → điền vào `TELEGRAM_CHAT_ID`.

### B. Thanh toán VietQR
- `VIETQR_BANK_ID`: Mã viết tắt ngân hàng theo chuẩn VietQR, ví dụ:
  - `MB` (MBBank), `VCB` (Vietcombank), `ACB`, `TCB` (Techcombank), `BIDV`, `ICB` (VietinBank), `TPB` (TPBank), `VPB` (VPBank), `STB` (Sacombank).
- `VIETQR_ACCOUNT_NO`: Số tài khoản nhận tiền (không khoảng trắng).
- `VIETQR_ACCOUNT_NAME`: Tên chủ tài khoản in hoa không dấu (VD: `NGUYEN HONG SON`).
- `VIETQR_TEMPLATE`: Để mặc định `compact2`.

### C. Kết nối Đại lý iNET (`developers.inet.vn`)
- `INET_API_KEY`: API Key ngữ cảnh **RESELLER** dạng `inet_sk_...` lấy từ `developers.inet.vn` → mục **API Keys**.
- `INET_REGISTER_PATH`: Mặc định `/reseller/domains/register`. Nếu trong tài liệu `developers.inet.vn` của tài khoản bạn dùng đường dẫn khác cho lệnh đăng ký tên miền, chỉ cần thay giá trị biến này khi chạy `deploy.sh`.

### D. Email SMTP (Tùy chọn)
Nếu muốn hệ thống tự gửi email xác nhận đơn (kèm mã VietQR) và email báo kích hoạt thành công cho khách:
- Với Gmail: bật xác minh 2 bước → tạo **App Password** (Mật khẩu ứng dụng) 16 ký tự.
- Cấu hình:
  - `SMTP_HOST="smtp.gmail.com"`
  - `SMTP_PORT="587"`
  - `SMTP_USER="Nhsonstudio@gmail.com"`
  - `SMTP_PASS="<app-password-16-ky-tu>"`
  - `SMTP_FROM="Hồng Sơn Studio <Nhsonstudio@gmail.com>"`

---

## 3. Lệnh cập nhật & deploy trên VPS

Trên VPS (`ssh root@...`), kéo code mới nhất và chạy `deploy.sh` kèm các biến môi trường:

```bash
cd /www/wwwroot/hongsonstudio.com
git pull origin main

ADMIN_PASSWORD="MatKhauManhCuaBan2026" \
INET_API_KEY="inet_sk_..." \
VIETQR_BANK_ID="MB" \
VIETQR_ACCOUNT_NO="SO_TAI_KHOAN" \
VIETQR_ACCOUNT_NAME="NGUYEN HONG SON" \
TELEGRAM_BOT_TOKEN="123456:ABC..." \
TELEGRAM_CHAT_ID="987654321" \
./deploy.sh
```

> **Mẹo cho lần sau đỡ gõ lại:** Bạn có thể lưu các biến trên vào file `.env.prod` trên VPS (không commit lên Git) rồi chạy:
> ```bash
> set -a && source /www/wwwroot/hongsonstudio.com/.env.prod && set +a && ./deploy.sh
> ```

### Kiểm tra sau khi deploy
Lệnh `deploy.sh` sẽ tự gọi `http://127.0.0.1:3000/api/health`, hoặc bạn kiểm tra trực tiếp:

```bash
curl -s https://hongsonstudio.com/api/health
```

Kết quả chuẩn khi đã cấu hình đủ:
```json
{
  "status": "ok",
  "port": 3000,
  "env": "production",
  "inetConfigured": true,
  "telegramConfigured": true,
  "vietqrConfigured": true,
  "smtpConfigured": false
}
```

---

## 4. Vận hành & xử lý sự cố nhanh

- **Xem / lọc / làm mới đơn hàng:** Vào `https://hongsonstudio.com` → **LỊCH HẸN** → đăng nhập → dùng nút **Làm Mới** hoặc bộ lọc **Dịch Vụ Số / Lịch Studio**.
- **Xoá đơn test / đơn mẫu:** Chọn đơn cần xoá → kéo xuống dưới cùng cột chi tiết → bấm **Xoá hồ sơ / đơn test** → **Xác nhận xoá**.
- **Kiểm tra dữ liệu gốc trên VPS:**
  ```bash
  cat /www/wwwroot/hongsonstudio.com/data/bookings.json
  ```
- **Xem log container khi cần debug (Telegram / iNET / SMTP):**
  ```bash
  docker logs --tail 100 hongsonstudio
  ```
