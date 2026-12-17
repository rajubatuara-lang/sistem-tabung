-- Insert 8 kategori tabungan untuk space "Tabungan Kita"
INSERT INTO savings_categories (space_id, name, target_amount, icon, color, description, archived)
VALUES
  ('2e9cbe89-e6b8-4a27-98c7-b0fb1d4e8a40', 'Pernikahan', 50000000, '💍', 'pink', 'Dana persiapan pernikahan', false),
  ('2e9cbe89-e6b8-4a27-98c7-b0fb1d4e8a40', 'Rumah', 100000000, '🏠', 'blue', 'Tabungan untuk beli rumah', false),
  ('2e9cbe89-e6b8-4a27-98c7-b0fb1d4e8a40', 'Liburan', 10000000, '✈️', 'purple', 'Dana liburan bersama', false),
  ('2e9cbe89-e6b8-4a27-98c7-b0fb1d4e8a40', 'Dana Darurat', 20000000, '🆘', 'red', 'Dana darurat keluarga', false),
  ('2e9cbe89-e6b8-4a27-98c7-b0fb1d4e8a40', 'Kendaraan', 30000000, '🚗', 'green', 'Tabungan beli motor/mobil', false),
  ('2e9cbe89-e6b8-4a27-98c7-b0fb1d4e8a40', 'Pendidikan', 15000000, '📚', 'yellow', 'Dana pendidikan masa depan', false),
  ('2e9cbe89-e6b8-4a27-98c7-b0fb1d4e8a40', 'Modal Usaha', 25000000, '💼', 'indigo', 'Modal untuk usaha bersama', false),
  ('2e9cbe89-e6b8-4a27-98c7-b0fb1d4e8a40', 'Gadget', 5000000, '📱', 'cyan', 'Tabungan beli gadget', false);

-- Verifikasi hasil insert
SELECT id, name, target_amount, icon, color, description 
FROM savings_categories 
WHERE space_id = '2e9cbe89-e6b8-4a27-98c7-b0fb1d4e8a40'
ORDER BY created_at;
