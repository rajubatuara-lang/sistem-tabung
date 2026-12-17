# 🧪 Testing Production dengan Supabase

## ✅ Checklist Setup

### 1. Environment Variables
- [x] `.env` sudah diisi dengan URL dan Anon Key yang benar
- [x] File `.env` tidak di-commit ke git (sudah ada di `.gitignore`)

### 2. Database Migration
- [ ] SQL migration sudah dijalankan di Supabase
- [ ] Semua 6 tabel sudah dibuat
- [ ] RLS policies sudah aktif
- [ ] Indexes sudah dibuat

### 3. Authentication Setup
- [ ] Email auth enabled di Supabase
- [ ] Email confirmation disabled (untuk testing)

## 🔄 Testing Flow

### Test 1: Signup & Create Space (Raju)

```bash
# 1. Buka aplikasi
npm run dev

# 2. Di browser
- Buka http://localhost:5173
- Klik "Atau login dengan email →"
- Klik tab "Daftar"
- Isi form:
  * Nama: Raju
  * Email: raju@test.com
  * Password: password123
- Klik "Daftar"

# 3. Setelah login, akan masuk halaman Onboarding
- Tab "Buat Ruang" (default)
- Nama Ruang: "Keuangan Raju & Jovita"
- Namamu: "Raju"
- Klik "Buat Ruang Keuangan"

# 4. ✅ Harus masuk ke Dashboard
- Sapaan: "Selamat pagi/siang/sore/malam, Raju!"
- Balance: Rp 0
- Belum ada transaksi

# 5. Catat Kode Undangan untuk Jovita
- Buka Settings
- Copy kode undangan (8 karakter)
```

### Test 2: Signup & Join Space (Jovita)

```bash
# 1. Buka browser Incognito/Private
# Atau gunakan browser berbeda

# 2. Buka aplikasi
http://localhost:5173

# 3. Signup
- Klik "Atau login dengan email →"
- Tab "Daftar"
- Nama: Jovita
- Email: jovita@test.com
- Password: password123
- Klik "Daftar"

# 4. Di halaman Onboarding
- Klik tab "Gabung"
- Kode Undangan: [paste kode dari Raju]
- Namamu: "Jovita"
- Klik "Gabung ke Ruang"

# 5. ✅ Harus masuk ke Dashboard yang sama dengan Raju
- Data space sama
- Bisa lihat transaksi yang dibuat Raju (kalau ada)
```

### Test 3: Tambah Pemasukan (Raju)

```bash
# Login sebagai Raju
# Dashboard → Klik "+ Tambah Pemasukan"

Form:
- Jenis: Pemasukan
- Nama: "Gaji Bulan Ini"
- Nominal: 5000000
- Kategori: "Gaji"
- Pemilik: Raju
- Tanggal: (hari ini)
- Klik "Simpan Transaksi"

# ✅ Verifikasi:
- Total Balance: Rp 5.000.000
- Pemasukan Bulan Ini: Rp 5.000.000
- Muncul di "Transaksi Terbaru"
- Muncul di halaman "Pemasukan"
```

### Test 4: Tambah Pengeluaran (Jovita)

```bash
# Login sebagai Jovita (browser lain)
# Dashboard → Klik "+ Tambah Pengeluaran"

Form:
- Jenis: Pengeluaran
- Nama: "Belanja Bulanan"
- Nominal: 1500000
- Kategori: "Belanja"
- Pemilik: Jovita
- Sumber Dana: Saldo Utama
- Klik "Simpan Transaksi"

# ✅ Verifikasi:
- Total Balance: Rp 3.500.000 (5jt - 1.5jt)
- Pengeluaran Bulan Ini: Rp 1.500.000
- Muncul di "Transaksi Terbaru"
```

### Test 5: Real-time Sync

```bash
# Browser Raju (masih login)
# Browser Jovita (tambah pengeluaran)

# ✅ Verifikasi di Browser Raju:
- Balance otomatis update (real-time)
- Transaksi Jovita langsung muncul
- Chart otomatis update
```

### Test 6: Kategori Tabungan

```bash
# Login sebagai Raju
# Menu "Kategori Tabungan" → "Buat Kategori"

Form:
- Nama: "Tabungan Rumah"
- Icon: "home"
- Warna: (pilih biru)
- Target: 50000000
- Tanggal Target: (1 tahun dari sekarang)
- Deskripsi: "DP Rumah Impian"
- Klik "Simpan"

# ✅ Verifikasi:
- Kategori muncul di dashboard
- Progress bar 0%
- Target: Rp 50.000.000
```

### Test 7: Alokasi ke Tabungan

```bash
# Dashboard → Klik "+ Tambah Pemasukan"
# Pilih tab "Alokasi Tabungan"

Form:
- Nama: "Alokasi ke Rumah"
- Nominal: 1000000
- Kategori Tabungan: "Tabungan Rumah"
- Klik "Simpan"

# ✅ Verifikasi:
- Dana Dialokasikan: Rp 1.000.000
- Dana Tersedia: Rp 2.500.000 (3.5jt - 1jt)
- Progress "Tabungan Rumah": 2% (1jt / 50jt)
```

### Test 8: Filter & Search

```bash
# Halaman "Pemasukan"
- Search: "Gaji"
- Filter Pemilik: "Raju"
- ✅ Hanya muncul transaksi Raju yang ada "Gaji"

# Halaman "Pengeluaran"
- Search: "Belanja"
- Filter Kategori: "Belanja"
- Filter Pemilik: "Jovita"
- ✅ Hanya muncul pengeluaran Jovita kategori Belanja
```

### Test 9: Hapus Transaksi

```bash
# Halaman "Pemasukan"
- Klik icon 🗑️ di transaksi "Gaji Bulan Ini"
- Konfirmasi: "Yakin ingin menghapus?"
- Klik "Hapus"

# ✅ Verifikasi:
- Transaksi hilang dari list
- Balance berkurang Rp 5.000.000
- Update di browser Jovita (real-time)
```

### Test 10: Logout & Login

```bash
# Klik "Keluar" di sidebar
# ✅ Kembali ke halaman login

# Login lagi dengan email & password
# ✅ Masuk ke dashboard dengan data yang sama
# ✅ Semua transaksi masih ada (persistent)
```

## 🐛 Troubleshooting

### Error: "Failed to fetch"
```bash
# Check:
1. npm run dev masih running
2. .env file ada dan terisi benar
3. Internet connection aktif
4. Supabase project tidak di-pause
```

### Error: "Invalid credentials"
```bash
# Solusi:
1. Pastikan email & password benar
2. Cek apakah email auth enabled di Supabase
3. Coba reset password
```

### Error: "Permission denied" / Data tidak muncul
```bash
# Check:
1. User sudah join space? (cek profiles table)
2. RLS policies sudah dibuat?
3. space_id di profiles tidak null?

# Debug di Supabase:
- Buka Table Editor → profiles
- Cek apakah user punya space_id
- Kalau null, berarti onboarding belum selesai
```

### Real-time tidak jalan
```bash
# Check di Supabase:
1. Database → Replication
2. Pastikan tables sudah di-enable untuk replication
3. Restart application
```

## 📊 Verifikasi Database

### Check Data di Supabase

```sql
-- Cek spaces
SELECT * FROM spaces;

-- Cek profiles
SELECT id, email, full_name, space_id FROM profiles;

-- Cek transactions
SELECT 
  id, 
  type, 
  title, 
  amount, 
  owner_name,
  transaction_date 
FROM transactions 
ORDER BY created_at DESC 
LIMIT 10;

-- Cek savings categories
SELECT * FROM savings_categories;

-- Cek balance per space
SELECT 
  space_id,
  SUM(amount) as total_balance
FROM transactions
GROUP BY space_id;
```

## ✅ Success Criteria

Semua test di atas harus berhasil:
- [x] Signup & Login
- [x] Create Space
- [x] Join Space
- [x] Add Income
- [x] Add Expense
- [x] Add Savings Category
- [x] Allocate to Savings
- [x] Real-time Sync
- [x] Filter & Search
- [x] Delete Transaction
- [x] Logout & Login again
- [x] Data persistent

## 🎉 Production Ready!

Jika semua test pass, aplikasi siap digunakan dengan Supabase production!
