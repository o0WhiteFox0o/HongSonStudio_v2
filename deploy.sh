#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/www/wwwroot/hongsonstudio.com"
IMAGE_NAME="hong-son-studio"
CONTAINER_NAME="hongsonstudio"
PORT="${PORT:-3000}"
ADMIN_PASSWORD="${ADMIN_PASSWORD:-MatKhauManhCuaBan2026}"
APP_URL="${APP_URL:-https://hongsonstudio.com}"
INET_API_KEY="${INET_API_KEY:-}"
INET_REGISTER_PATH="${INET_REGISTER_PATH:-/reseller/domains/register}"

# Thông báo đơn hàng (Telegram & SMTP)
TELEGRAM_BOT_TOKEN="${TELEGRAM_BOT_TOKEN:-}"
TELEGRAM_CHAT_ID="${TELEGRAM_CHAT_ID:-}"
SMTP_HOST="${SMTP_HOST:-}"
SMTP_PORT="${SMTP_PORT:-587}"
SMTP_USER="${SMTP_USER:-}"
SMTP_PASS="${SMTP_PASS:-}"
SMTP_FROM="${SMTP_FROM:-}"

# Thanh toán VietQR
VIETQR_BANK_ID="${VIETQR_BANK_ID:-}"
VIETQR_ACCOUNT_NO="${VIETQR_ACCOUNT_NO:-}"
VIETQR_ACCOUNT_NAME="${VIETQR_ACCOUNT_NAME:-}"
VIETQR_TEMPLATE="${VIETQR_TEMPLATE:-compact2}"

cd "$APP_DIR"

echo "==> Building Docker image: $IMAGE_NAME"
docker build -t "$IMAGE_NAME" .

mkdir -p "$APP_DIR/data"

echo "==> Restarting container: $CONTAINER_NAME"
docker rm -f "$CONTAINER_NAME" 2>/dev/null || true

docker run -d \
  --name "$CONTAINER_NAME" \
  --restart unless-stopped \
  -p "127.0.0.1:${PORT}:${PORT}" \
  -v "${APP_DIR}/data:/app/data" \
  -e NODE_ENV=production \
  -e PORT="$PORT" \
  -e ADMIN_PASSWORD="$ADMIN_PASSWORD" \
  -e APP_URL="$APP_URL" \
  -e INET_API_KEY="$INET_API_KEY" \
  -e INET_REGISTER_PATH="$INET_REGISTER_PATH" \
  -e TELEGRAM_BOT_TOKEN="$TELEGRAM_BOT_TOKEN" \
  -e TELEGRAM_CHAT_ID="$TELEGRAM_CHAT_ID" \
  -e VIETQR_BANK_ID="$VIETQR_BANK_ID" \
  -e VIETQR_ACCOUNT_NO="$VIETQR_ACCOUNT_NO" \
  -e VIETQR_ACCOUNT_NAME="$VIETQR_ACCOUNT_NAME" \
  -e VIETQR_TEMPLATE="$VIETQR_TEMPLATE" \
  -e SMTP_HOST="$SMTP_HOST" \
  -e SMTP_PORT="$SMTP_PORT" \
  -e SMTP_USER="$SMTP_USER" \
  -e SMTP_PASS="$SMTP_PASS" \
  -e SMTP_FROM="$SMTP_FROM" \
  "$IMAGE_NAME"

sleep 2
echo "==> Health check:"
curl -s "http://127.0.0.1:${PORT}/api/health"
echo ""
