#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/www/wwwroot/hongsonstudio.com"
IMAGE_NAME="hong-son-studio"
CONTAINER_NAME="hongsonstudio"
PORT="${PORT:-3000}"
ADMIN_PASSWORD="${ADMIN_PASSWORD:-MatKhauManhCuaBan2026}"
APP_URL="${APP_URL:-https://hongsonstudio.com}"
INET_API_KEY="${INET_API_KEY:-}"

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
  "$IMAGE_NAME"

sleep 2
echo "==> Health check:"
curl -s "http://127.0.0.1:${PORT}/api/health"
echo ""
