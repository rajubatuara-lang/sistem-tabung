# 🗄️ Setup Database Supabase

## Langkah 1: Jalankan Migration SQL

1. Buka **Supabase Dashboard**: https://supabase.com/dashboard
2. Pilih project: **mpbkfrjsjssqlkoraigb**
3. Klik **SQL Editor** di menu kiri
4. Klik **New Query**
5. Copy seluruh isi file `supabase/migrations/20261216161836_create_couple_finance_schema.sql`
6. Paste ke SQL Editor
7. Klik **Run** (atau tekan Ctrl+Enter)
8. ✅ Tunggu sampai selesai (semua tabel, indexes, dan policies akan dibuat)

## Langkah 2: Verifikasi Tabel

Buka **Table Editor** dan pastikan tabel berikut sudah ada:
- ✅ `spaces`
- ✅ `profiles`
- ✅ `transactions`
- ✅ `savings_categories`
- ✅ `savings_allocations`
- ✅ `monthly_reports`

## Langkah 3: Setup Data Awal (Opsional)

Jika ingin membuat data sample untuk Raju dan Jovita:

```sql
-- 1. Buat Space untuk Raju & Jovita
INSERT INTO spaces (name, invite_code, partner1_name, partner2_name)
VALUES ('Keuangan Raju & Jovita', 'RAJUJOV1', 'Raju', 'Jovita');

-- Note: Profiles akan otomatis dibuat saat user pertama kali signup/login
-- RLS akan mengatur akses berdasarkan space_id
```

## Langkah 4: Test Koneksi dari Aplikasi

```bash
# Restart dev server
npm run dev

# Buka aplikasi
# Klik "Atau login dengan email →"
# Daftar akun baru untuk Raju
```

## 🔐 Authentication Setup

### Enable Email Auth:
1. Buka **Authentication** → **Providers**
2. Enable **Email** provider
3. Disable email confirmation (untuk testing): 
   - **Settings** → **Email Auth** → Disable "Enable email confirmations"

## 📋 Yang Sudah Dikonfigurasi:

### Tables ✅
- `spaces` - Ruang keuangan bersama
- `profiles` - User profiles
- `transactions` - Semua transaksi (income/expense/allocation)
- `savings_categories` - Kategori tabungan
- `savings_allocations` - Tracking kontribusi per partner
- `monthly_reports` - Laporan bulanan

### Security ✅
- Row Level Security (RLS) enabled di semua tabel
- Policy: Hanya member space yang bisa akses data
- Helper function: `is_space_member(uuid)` untuk validasi

### Indexes ✅
- Optimized query untuk transactions by date
- Index untuk space_id di semua tabel
- Composite index untuk monthly reports

## 🎯 Flow User:

1. **Signup** → Buat akun (email + password)
2. **Create Profile** → Otomatis dibuat di tabel profiles
3. **Join/Create Space** → 
   - Buat space baru ATAU
   - Join space existing dengan invite code
4. **Manage Transactions** → Semua fitur aplikasi sudah bisa digunakan

## 🔧 Troubleshooting:

### Error: "Failed to execute query"
- Pastikan SQL dijalankan dengan benar
- Check error message di output SQL Editor
- Coba run ulang (idempotent, aman dijalankan berkali-kali)

### Error: "Permission denied"
- Pastikan RLS policies sudah dibuat
- Check apakah user sudah punya space_id di profiles

### Data tidak muncul
- Check apakah user sudah join space
- Verifikasi space_id di profiles match dengan data

## 📞 Support

Jika ada masalah:
1. Check Supabase Logs: **Logs** → **Postgres Logs**
2. Check Auth Logs: **Authentication** → **Logs**
3. Verify RLS: **Table Editor** → Klik tabel → **RLS Policies**
