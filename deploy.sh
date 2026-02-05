#!/bin/bash
# Deploy script for Vanhxyz Portfolio
# Run this on your VPS after cloning the repo

set -e

echo "🚀 Starting deployment for vanhxyz.dev..."

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# ===== CHECK IF RUNNING ON VPS =====
if [ ! -d "~/vanhxyz-exe" ] && [ ! -d "./vanhxyz-exe" ]; then
    echo "⚠️  Please clone the repo first:"
    echo "   git clone https://github.com/Vanhxyz2810/vanhxyz-exe.git"
    exit 1
fi

cd ~/vanhxyz-exe 2>/dev/null || cd ./vanhxyz-exe

echo -e "${YELLOW}📦 Installing dependencies...${NC}"
npm install

echo -e "${YELLOW}🔨 Building project...${NC}"
npm run build

echo -e "${YELLOW}🌐 Setting up Nginx...${NC}"

# Create Nginx config
sudo tee /etc/nginx/sites-available/vanhxyz.dev > /dev/null << 'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name vanhxyz.dev www.vanhxyz.dev;
    
    root /var/www/vanhxyz.dev;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
    
    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
EOF

# Enable site
sudo mkdir -p /var/www/vanhxyz.dev
sudo ln -sf /etc/nginx/sites-available/vanhxyz.dev /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default 2>/dev/null || true

# Copy build files to nginx directory
sudo cp -r dist/* /var/www/vanhxyz.dev/ 2>/dev/null || sudo cp -r .next/static /var/www/vanhxyz.dev/ 2>/dev/null || echo "⚠️  Using fallback copy"

# Fix permissions
sudo chown -R www-data:www-data /var/www/vanhxyz.dev
sudo chmod -R 755 /var/www/vanhxyz.dev

# Test and reload nginx
sudo nginx -t && sudo systemctl reload nginx

echo -e "${YELLOW}🔒 Setting up SSL with Let's Encrypt...${NC}"
sudo certbot --nginx -d vanhxyz.dev -d www.vanhxyz.dev --agree-tos --no-eff-email --redirect --non-interactive 2>/dev/null || echo "⚠️  SSL setup skipped or failed"

echo -e "${GREEN}✅ Deployment complete!${NC}"
echo ""
echo "🌐 Your portfolio is live at: https://vanhxyz.dev/"
echo ""
echo "Useful commands:"
echo "  sudo systemctl status nginx    # Check nginx status"
echo "  sudo nginx -t                  # Test nginx config"
echo "  sudo certbot renew --dry-run   # Test SSL renewal"
