#!/bin/bash
# Deploy Sanna Web to server
# Usage: Run this script from PowerShell using: bash deploy.sh
# Or use the individual commands below

SERVER="root@103.160.144.225"
REMOTE_DIR="/var/www/sanna-web"

echo "=== Sanna Innovations Deployment Script ==="
echo "Target: $SERVER:$REMOTE_DIR"
echo ""

# 1. Sync files to server (excluding .git, node_modules, deploy scripts, etc.)
echo "[1/4] Syncing files to server..."
rsync -avz --delete \
  --exclude '.git' \
  --exclude 'node_modules' \
  --exclude 'deploy.tar.gz' \
  --exclude 'deploy_html.tar.gz' \
  --exclude 'deploy_nav.tar.gz' \
  --exclude 'extracted_images' \
  --exclude 'extracted_images_pil' \
  --exclude 'test_images.html' \
  --exclude 'deploy.sh' \
  ./ "$SERVER:$REMOTE_DIR/"

echo ""
echo "[2/4] Installing Node.js dependencies and setting up PM2..."
ssh "$SERVER" << 'EOF'
  # Install PM2 globally if not present
  which pm2 > /dev/null 2>&1 || npm install -g pm2

  # Stop existing server instance if running
  pm2 stop sanna-cms 2>/dev/null || true
  pm2 delete sanna-cms 2>/dev/null || true

  # Start the Node.js CMS server
  cd /var/www/sanna-web
  pm2 start server.js --name sanna-cms
  pm2 save
EOF

echo ""
echo "[3/4] Updating Nginx configuration..."
ssh "$SERVER" << 'EOF'
  # Copy nginx config
  cp /var/www/sanna-web/sannaweb_nginx.conf /etc/nginx/sites-available/sannaweb
  ln -sf /etc/nginx/sites-available/sannaweb /etc/nginx/sites-enabled/sannaweb 2>/dev/null || true

  # Test and reload nginx
  nginx -t && systemctl reload nginx
  echo "Nginx reloaded successfully."
EOF

echo ""
echo "[4/4] Verifying deployment..."
ssh "$SERVER" "pm2 status sanna-cms"

echo ""
echo "=== Deployment Complete ==="
echo "Website: https://sannainnovations.com"
echo "Admin:   https://sannainnovations.com/admin/"
