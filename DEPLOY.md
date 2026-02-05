# Deploy Guide - Vanhxyz Portfolio

Deploy portfolio Next.js lên VPS Ubuntu với domain `vanhxyz.dev`.

## Yêu cầu

- VPS Ubuntu 20.04/22.04
- Domain `vanhxyz.dev` đã trỏ về IP VPS
- SSH access

## Các bước thực hiện

### 1. SSH vào VPS

```bash
ssh ubuntu@ip-172-26-6-209
```

### 2. Cài đặt Node.js & Nginx

```bash
# Cài Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs nginx

# Kiểm tra
node -v  # v20.x.x
npm -v   # 10.x.x
```

### 3. Clone & Build

```bash
cd ~
git clone https://github.com/Vanhxyz2810/vanhxyz-exe.git
cd vanhxyz-exe
npm install
npm run build
```

### 4. Cấu hình Nginx

```bash
# Tạo config
sudo tee /etc/nginx/sites-available/vanhxyz.dev << 'EOF'
server {
    listen 80;
    server_name vanhxyz.dev www.vanhxyz.dev;
    
    root /var/www/vanhxyz.dev;
    index index.html;
    
    location / {
        try_files $uri $uri/ =404;
    }
    
    # Gzip
    gzip on;
    gzip_types text/plain text/css application/javascript;
}
EOF

# Enable site
sudo mkdir -p /var/www/vanhxyz.dev
sudo ln -sf /etc/nginx/sites-available/vanhxyz.dev /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

# Copy files
sudo cp -r dist/* /var/www/vanhxyz.dev/
sudo chown -R www-data:www-data /var/www/vanhxyz.dev

# Restart nginx
sudo nginx -t && sudo systemctl restart nginx
```

### 5. Cài SSL (Let's Encrypt)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d vanhxyz.dev -d www.vanhxyz.dev --agree-tos --redirect
```

### 6. Mở Firewall

```bash
sudo ufw allow 'Nginx Full'
sudo ufw allow OpenSSH
sudo ufw enable
```

## ✅ Hoàn tất!

Truy cập: **https://vanhxyz.dev/**

---

## Auto Deploy Script

```bash
# Upload script lên VPS
scp deploy.sh ubuntu@ip-172-26-6-209:~/

# SSH và chạy
ssh ubuntu@ip-172-26-6-209
chmod +x deploy.sh
./deploy.sh
```

## Update sau này

```bash
ssh ubuntu@ip-172-26-6-209
cd ~/vanhxyz-exe
git pull
npm install
npm run build
sudo cp -r dist/* /var/www/vanhxyz.dev/
```
