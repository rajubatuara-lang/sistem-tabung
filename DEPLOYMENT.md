# 🚀 Deployment Guide

Panduan lengkap untuk deploy aplikasi **Tabungan Bersama** ke berbagai platform hosting.

---

## 📋 Prerequisites

Sebelum deploy, pastikan:
- ✅ Project sudah di push ke GitHub
- ✅ Supabase project sudah setup dan migration sudah dijalankan
- ✅ Environment variables sudah siap (URL & Anon Key)

---

## 🌐 Vercel (Recommended)

### Method 1: Via Dashboard (Termudah)

1. **Login ke Vercel**
   - Buka [vercel.com](https://vercel.com)
   - Login dengan GitHub account

2. **Import Project**
   - Klik **"Add New..."** → **"Project"**
   - Pilih repository: `rajubatuara-lang/sistem-tabung`
   - Klik **"Import"**

3. **Configure Project**
   ```
   Framework Preset: Vite
   Root Directory: ./
   Build Command: npm run build
   Output Directory: dist
   Install Command: npm install
   ```

4. **Add Environment Variables**
   - Klik **"Environment Variables"**
   - Tambahkan:
     ```
     VITE_SUPABASE_URL = https://mpbkfrjsjssqlkoraigb.supabase.co
     VITE_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
     ```

5. **Deploy**
   - Klik **"Deploy"**
   - Tunggu proses build (2-3 menit)
   - Deployment URL: `https://sistem-tabung.vercel.app` atau custom domain

6. **Update README**
   - Copy deployment URL
   - Update link di `README.md` bagian "Live Demo"

### Method 2: Via Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel

# Follow prompts:
# - Link to existing project? No
# - Project name: sistem-tabung
# - Directory: ./
# - Want to override settings? Yes
# - Build Command: npm run build
# - Output Directory: dist

# Add environment variables
vercel env add VITE_SUPABASE_URL
vercel env add VITE_SUPABASE_ANON_KEY

# Deploy to production
vercel --prod
```

---

## 🌟 Netlify

### Method 1: Via Dashboard

1. **Login ke Netlify**
   - Buka [netlify.com](https://netlify.com)
   - Login dengan GitHub

2. **Import Project**
   - Klik **"Add new site"** → **"Import an existing project"**
   - Pilih **"GitHub"**
   - Authorize Netlify
   - Pilih repository: `rajubatuara-lang/sistem-tabung`

3. **Configure Build**
   ```
   Build command: npm run build
   Publish directory: dist
   ```

4. **Add Environment Variables**
   - Klik **"Site settings"** → **"Environment variables"**
   - Add:
     ```
     VITE_SUPABASE_URL = https://mpbkfrjsjssqlkoraigb.supabase.co
     VITE_SUPABASE_ANON_KEY = your-anon-key
     ```

5. **Deploy**
   - Klik **"Deploy site"**
   - Deployment URL: `https://sistem-tabung.netlify.app`

### Method 2: Via Netlify CLI

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Initialize
netlify init

# Build
npm run build

# Deploy
netlify deploy --prod --dir=dist
```

---

## 🔥 Firebase Hosting

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize Firebase
firebase init hosting
# ? What do you want to use as your public directory? dist
# ? Configure as a single-page app? Yes
# ? Set up automatic builds with GitHub? No

# Build
npm run build

# Deploy
firebase deploy --only hosting
```

---

## 🌍 GitHub Pages (Static Only)

**⚠️ Warning:** GitHub Pages tidak support environment variables. Hanya untuk demo/testing.

```bash
# Install gh-pages
npm install -g gh-pages

# Build
npm run build

# Deploy
gh-pages -d dist
```

---

## 📦 Self-Hosted (VPS/Server)

### Nginx + PM2

1. **Build Project**
   ```bash
   npm run build
   ```

2. **Upload `dist/` folder** ke server
   ```bash
   scp -r dist/* user@server:/var/www/sistem-tabung/
   ```

3. **Configure Nginx**
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;
       root /var/www/sistem-tabung;
       index index.html;
       
       location / {
           try_files $uri $uri/ /index.html;
       }
   }
   ```

4. **Reload Nginx**
   ```bash
   sudo systemctl reload nginx
   ```

---

## 🔐 Environment Variables Security

### Production Best Practices

1. **Never commit `.env` to Git** ✅ (already in `.gitignore`)

2. **Rotate keys regularly**
   - Generate new Anon Key di Supabase setiap 3-6 bulan
   - Update di deployment platform

3. **Use different projects for dev/prod**
   - Dev: `sistem-tabung-dev`
   - Production: `sistem-tabung-prod`

4. **Enable RLS** sebelum production
   ```sql
   ALTER TABLE spaces ENABLE ROW LEVEL SECURITY;
   ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
   -- dst...
   ```

---

## ✅ Post-Deployment Checklist

After successful deployment:

- [ ] Test login dengan 2 user (Raju & Jovita)
- [ ] Test create transaksi (income, expense, allocation)
- [ ] Test create kategori tabungan
- [ ] Test real-time sync (buka 2 browser berbeda)
- [ ] Test responsive design (mobile, tablet, desktop)
- [ ] Update README.md dengan production URL
- [ ] Add custom domain (optional)
- [ ] Setup SSL/HTTPS (auto di Vercel/Netlify)
- [ ] Enable RLS di Supabase
- [ ] Setup monitoring (Sentry, LogRocket, etc.)
- [ ] Setup analytics (Google Analytics, Plausible, etc.)

---

## 🔄 Auto-Deploy (CI/CD)

### Vercel Auto-Deploy

Vercel automatically deploys when you push to GitHub:
```bash
git add .
git commit -m "feat: new feature"
git push origin main
# Vercel will auto-deploy in 2-3 minutes
```

### Netlify Auto-Deploy

Netlify juga auto-deploy on git push. Lihat build logs di dashboard.

---

## 🐛 Troubleshooting

### Build Failed

**Error: `Missing environment variables`**
```bash
# Solution: Add env vars di deployment platform
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
```

**Error: `Command failed: npm run build`**
```bash
# Solution: Test build locally first
npm run build
# Fix errors, then push again
```

### Blank Page After Deploy

**Check:**
1. Browser console untuk errors
2. Network tab untuk failed requests
3. Env vars sudah benar?
4. Base URL di vite.config.ts (untuk subdirectory hosting)

### Database Connection Failed

**Check:**
1. Supabase URL benar?
2. Anon Key valid?
3. RLS policies tidak terlalu ketat?
4. User sudah punya profile & space_id?

---

## 📊 Monitoring Production

### Recommended Tools

- **Vercel Analytics** - Built-in performance monitoring
- **Sentry** - Error tracking
- **LogRocket** - Session replay
- **Google Analytics** - User analytics
- **Supabase Dashboard** - Database monitoring

---

## 🎉 Done!

Setelah deployment success, aplikasi akan live di:
- Vercel: `https://sistem-tabung.vercel.app`
- Netlify: `https://sistem-tabung.netlify.app`
- Custom domain: `https://yourdomain.com`

**Share link dengan Raju & Jovita dan mulai kelola keuangan bersama! 💰💑**
