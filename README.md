# 💰 Tabungan Bersama

Aplikasi manajemen keuangan untuk pasangan yang ingin mengelola tabungan bersama dengan bijak.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![React](https://img.shields.io/badge/React-18.3.1-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5.3-blue)
![Tailwind](https://img.shields.io/badge/Tailwind-3.4.1-38bdf8)
![Supabase](https://img.shields.io/badge/Supabase-green)
![License](https://img.shields.io/badge/license-MIT-green)

---

## 🌐 Live Demo

**🚀 Akses Sistem:** [https://rajubatuara-lang.github.io/sistem-tabung/](https://rajubatuara-lang.github.io/sistem-tabung/)  
**📂 GitHub Repo:** [https://github.com/rajubatuara-lang/sistem-tabung](https://github.com/rajubatuara-lang/sistem-tabung)

**📱 Demo Credentials:**
```
Email: raju@example.com | Password: demo123
Email: jovita@example.com | Password: demo123
```

> **⚠️ Important:** Repository harus **public** dan GitHub Pages harus diaktifkan untuk link ini berfungsi.

---

---

## 📚 Table of Contents

- [Live Demo](#-live-demo)
- [Fitur Utama](#-fitur-utama)
- [Quick Start](#-quick-start)
- [Cara Menggunakan](#-cara-menggunakan)
- [Struktur Project](#️-struktur-project)
- [Tech Stack](#-tech-stack)
- [Development](#-development)
- [Database Schema](#-database-schema)
- [Deployment](#-deployment)
- [Links](#-links)

---

## ✨ Fitur Utama

### 🎯 Manajemen Keuangan
- **Pencatatan Pemasukan & Pengeluaran** - Catat setiap transaksi dengan detail lengkap
- **Kategori Tabungan** - Buat target tabungan untuk tujuan tertentu (rumah, liburan, dll)
- **Alokasi Dana** - Pindahkan uang dari saldo utama ke kategori tabungan
- **Multi-User Support** - Tracking siapa yang melakukan transaksi (Raju/Jovita)

### 📊 Visualisasi & Laporan
- **Dashboard Interaktif** - Chart pemasukan vs pengeluaran
- **Progress Tracking** - Monitor progress target tabungan dengan progress bar
- **Kontribusi Partner** - Lihat kontribusi masing-masing partner
- **Filter & Search** - Cari transaksi berdasarkan kategori, pemilik, dan keyword

### 🎨 Desain Modern
- **Gradasi Biru Mewah** - UI modern dengan glassmorphism
- **Responsive Design** - Mobile-first design yang nyaman di semua perangkat
- **Dark/Light Accents** - Warna kontras untuk membedakan pemasukan dan pengeluaran
- **Smooth Animations** - Transisi halus dan hover effects

## 🚀 Quick Start

### Mode Demo (Tanpa Database)

```bash
# Install dependencies
npm install

# Jalankan development server
npm run dev
```

Aplikasi akan berjalan di `http://localhost:5173`

**Login Demo:**
- Pilih **Raju** atau **Jovita** di halaman login
- Data akan tersimpan di browser (localStorage)

### Mode Production (Dengan Supabase)

1. **Setup Supabase Project**
   - Buat project di [supabase.com](https://supabase.com)
   - Jalankan migration SQL di `supabase/migrations/`

2. **Konfigurasi Environment**
   ```bash
   # Copy .env.example ke .env
   cp .env.example .env
   
   # Edit .env dan isi dengan credentials Supabase:
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

3. **Jalankan Aplikasi**
   ```bash
   npm run dev
   ```

## 📱 Cara Menggunakan

### 1. Login
- **Mode Demo**: Klik card Raju atau Jovita
- **Mode Real**: Gunakan email dan password

### 2. Dashboard
- Lihat total saldo, pemasukan, dan pengeluaran bulan ini
- Monitor progress target tabungan
- Cek transaksi terbaru

### 3. Tambah Transaksi
Klik tombol **+ Tambah Pemasukan** atau **+ Tambah Pengeluaran**:
- Pilih jenis transaksi (Pemasukan/Pengeluaran/Alokasi)
- Isi nama transaksi dan nominal
- Pilih kategori
- Pilih pemilik (Raju/Jovita)
- Tambahkan catatan (opsional)

### 4. Kelola Kategori Tabungan
Buka menu **Kategori Tabungan**:
- Klik **Buat Kategori**
- Isi nama, target nominal, dan tanggal target
- Pilih icon dan warna
- Alokasikan dana ke kategori

### 5. Lihat Laporan
- **Riwayat**: Semua transaksi dengan filter
- **Kontribusi**: Perbandingan kontribusi Raju & Jovita
- **Laporan**: Analisis bulanan

## 🏗️ Struktur Project

```
sistem-tabung/
├── src/
│   ├── components/        # Komponen UI reusable
│   │   ├── ui/           # Komponen UI dasar (Modal, Toast, dll)
│   │   ├── Sidebar.tsx   # Navigasi desktop
│   │   └── BottomNav.tsx # Navigasi mobile
│   ├── context/          # React Context untuk state management
│   │   ├── AuthContext.tsx
│   │   ├── DataContext.tsx
│   │   └── ...
│   ├── pages/            # Halaman-halaman aplikasi
│   │   ├── AuthPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── IncomePage.tsx
│   │   └── ...
│   ├── lib/              # Utilities & helpers
│   │   ├── supabase.ts   # Supabase client
│   │   ├── mockStorage.ts # LocalStorage helper
│   │   ├── types.ts      # TypeScript types
│   │   └── utils.ts      # Helper functions
│   └── main.tsx          # Entry point
├── supabase/
│   └── migrations/       # Database migrations
├── .env                  # Environment variables (create this)
└── package.json
```

## 🎨 Tech Stack

- **Framework**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Icons**: Lucide React
- **Database**: Supabase (PostgreSQL)
- **Storage**: LocalStorage (mode demo)

## 🔧 Development

### Commands

```bash
# Install dependencies
npm install

# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Type checking
npm run typecheck

# Linting
npm run lint
```

### Environment Variables

```env
# Supabase Configuration
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## 📊 Database Schema

### Tables
- **profiles** - User profiles
- **spaces** - Ruang keuangan bersama
- **transactions** - Semua transaksi (pemasukan/pengeluaran/alokasi)
- **savings_categories** - Kategori tabungan
- **savings_allocations** - Riwayat alokasi ke kategori
- **monthly_reports** - Laporan bulanan

Lihat detail schema di `supabase/migrations/`

## 🎯 Roadmap

- [ ] Export data ke Excel/PDF
- [ ] Reminder & notifikasi
- [ ] Budget planning per kategori
- [ ] Multi-currency support
- [ ] Statistik lanjutan
- [ ] Mobile app (React Native)

## 🚀 Deployment

### Deploy ke Vercel (Recommended)

1. **Push ke GitHub** (sudah dilakukan ✅)

2. **Deploy ke Vercel:**
   - Buka [vercel.com](https://vercel.com)
   - Klik **Import Project**
   - Pilih repository: `rajubatuara-lang/sistem-tabung`
   - Tambahkan Environment Variables:
     ```
     VITE_SUPABASE_URL=https://mpbkfrjsjssqlkoraigb.supabase.co
     VITE_SUPABASE_ANON_KEY=your-anon-key
     ```
   - Klik **Deploy**

3. **Update README** dengan live URL

### Deploy ke Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build project
npm run build

# Deploy
netlify deploy --prod
```

### Manual Deployment

1. Build production:
   ```bash
   npm run build
   ```

2. Upload folder `dist/` ke hosting (Vercel, Netlify, Firebase, dll)

## 📱 Screenshots

### Dashboard
![Dashboard](docs/dashboard.png)

### Kategori Tabungan
![Savings Categories](docs/savings.png)

### Transaksi
![Transactions](docs/transactions.png)

> Screenshots akan ditambahkan setelah deployment

## 👥 Users

Aplikasi ini dibuat untuk:
- **Raju** - Partner 1
- **Jovita** - Partner 2

## 🔗 Links

- **GitHub Repository**: [https://github.com/rajubatuara-lang/sistem-tabung](https://github.com/rajubatuara-lang/sistem-tabung)
- **Live Demo**: [https://sistem-tabung.vercel.app](https://sistem-tabung.vercel.app) *(update setelah deploy)*
- **Supabase Dashboard**: [https://supabase.com/dashboard/project/mpbkfrjsjssqlkoraigb](https://supabase.com/dashboard/project/mpbkfrjsjssqlkoraigb)
- **Documentation**: 
  - [Setup Database](SETUP_DATABASE.md)
  - [Testing Production](TEST_PRODUCTION.md)

## 📄 License

MIT License - bebas digunakan untuk personal maupun komersial

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests

## 💬 Support

Jika ada pertanyaan atau masalah, silakan buat issue di repository ini.

---

**Dibuat dengan ❤️ untuk pasangan yang peduli masa depan**
