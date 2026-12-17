# Portfolio của Vanhxyz

Hero của trang là control-flow graph của một file ELF x86-64 thật, được dựng từ chính dữ liệu portfolio lúc build. Chạy trên Linux, nó kiểm tra debugger bằng `ptrace`, giải mã XOR phần văn bản, rồi in ra tên, vai trò, danh sách project và email. Chi tiết thiết kế nằm trong `design-system.md`.

## Sửa nội dung

Toàn bộ nội dung nằm trong `data/portfolio-data.ts`. Đổi tên project hay câu giới thiệu ở đó thì file ELF, số byte và mọi địa chỉ trên trang tự cập nhật theo. Tên, câu giới thiệu, email và slug project phải là ASCII.

Project và mạng xã hội chỉ hiện mũi tên ↗ khi có `url`. Chỉ điền `url` khi link mở được với người lạ, để trang không dẫn khách vào 404.

Thêm bài viết: thêm một mục vào `writeups` trong file dữ liệu, rồi tạo `app/writeups/<slug>/page.tsx`. Xem `anti-debug-elf` làm mẫu. Bài mới tự xuất hiện ở trang chủ và trong ô tìm kiếm Ctrl+K.

Thêm icon: đặt `assets/icons/<tên>.svg` và `assets/icons/meta/<tên>.json`, rồi chạy `npm run icons`.

Đổi file mẫu của mục "Every file has a shape": chạy `npm run cloud -- <đường dẫn file PE> <tên hiển thị> "<dòng ghi nguồn>"`. Lệnh ghi lại `public/cloud.bin` và `lib/cloud.generated.ts`, số entropy trên trang lấy từ đó. Mẫu hiện tại là `nasm.exe` của NASM 3.02 (BSD-2-Clause).

## 📦 Development

```bash
# Install dependencies
npm install

# Run dev server
npm run dev

# Build static export
npm run build
```

## 🌐 Deploy lên VPS

### Lần đầu setup:

```bash
# 1. Clone repo trên VPS
cd ~
git clone https://github.com/your-username/portfolio.git vanhxyz-exe
cd vanhxyz-exe

# 2. Install dependencies
npm install

# 3. Build
npm run build

# 4. Copy vào nginx web root
sudo mkdir -p /var/www/vanhxyz.dev
sudo cp -r dist/* /var/www/vanhxyz.dev/
sudo chown -R www-data:www-data /var/www/vanhxyz.dev

# 5. Config nginx (nếu chưa có)
sudo tee /etc/nginx/sites-available/vanhxyz.dev << 'EOF'
server {
    listen 80;
    server_name vanhxyz.dev www.vanhxyz.dev;

    root /var/www/vanhxyz.dev;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /_next/static {
        expires 365d;
        access_log off;
    }

    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
EOF

sudo ln -sf /etc/nginx/sites-available/vanhxyz.dev /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl restart nginx

# 6. SSL (optional)
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d vanhxyz.dev -d www.vanhxyz.dev
```

### Update sau này:

```bash
# Chạy trên VPS
cd ~/vanhxyz-exe
bash update.sh
```

Hoặc thủ công:

```bash
# Pull code mới
git pull

# Install dependencies (nếu có thay đổi)
npm install

# Build lại
npm run build

# Copy vào web root
sudo rm -rf /var/www/vanhxyz.dev/*
sudo cp -r dist/* /var/www/vanhxyz.dev/
sudo chown -R www-data:www-data /var/www/vanhxyz.dev

# Clear cache (optional)
sudo systemctl restart nginx
```

## 📁 Project Structure

```
├── app/                  # Layout, trang chủ, CSS gốc (màu, font)
│   └── writeups/         # Mỗi bài viết một thư mục
├── components/
│   ├── hero/             # Khung disassembler: graph, assembly, hex; tên có thấu kính byte
│   ├── shape/            # Vẽ đám mây byte bằng WebGL
│   ├── skills/           # Dải logic analyzer cho kỹ năng, lớp bụi tụ thành icon công cụ
│   ├── Palette.tsx       # Ô tìm kiếm Ctrl+K
│   ├── sections/         # Projects, Shape, CallFrame, Write-ups, Skills, About, Contact, Footer
│   └── ui/               # Icon, Arrow, Mentions
├── data/                 # Toàn bộ nội dung
├── lib/elf.ts            # Dựng file ELF, các khối lệnh và cạnh nối
├── lib/call.ts           # Chương trình thứ hai (một lời gọi hàm) và từng trạng thái của nó
├── assets/icons/         # SVG gốc của icon, kèm nguồn và giấy phép
├── scripts/              # Build sprite icon, lấy mẫu byte cho đám mây
├── styles/               # CSS cho hero và các section
└── dist/                 # Kết quả build (gitignored)
```

## 🛠️ Tech Stack

- **Framework:** Next.js 15 (App Router)
- **React:** 19.0
- **Styling:** Tailwind CSS 3.4
- **Animations:** CSS và Web Animations API, không dùng thư viện ngoài
- **TypeScript:** 5.3
- **Icons:** Sprite SVG tự host, xem `assets/icons/SOURCES.md`

## ⚙️ Configuration

- **Static Export:** Enabled (`output: 'export'`)
- **Build Output:** `dist/`
- **Trailing Slash:** Enabled for better nginx compatibility

## 🐛 Troubleshooting

### Web không update sau khi deploy?

```bash
# 1. Clear browser cache: Ctrl+Shift+R hoặc Incognito mode

# 2. Check nginx đang serve file nào
curl http://localhost | head -50

# 3. Restart nginx
sudo systemctl restart nginx

# 4. Check nginx error log
sudo tail -50 /var/log/nginx/error.log
```

### Build lỗi?

```bash
# Clean cache và rebuild
rm -rf .next dist node_modules
npm install
npm run build
```

---

**Live:** https://vanhxyz.dev
