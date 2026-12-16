import { useMemo, useState } from 'react';
import { Plus, PiggyBank, Pencil, Trash2, Calendar, Target } from 'lucide-react';
import { Home, Plane, Shield, Heart, Car, Sprout, Coins, GraduationCap, Gift, Landmark } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import RupiahInput from '@/components/ui/RupiahInput';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { useData } from '@/context/DataContext';
import { useToast } from '@/components/ui/Toast';
import { ProgressBar, PageHeader, EmptyState } from '@/components/shared';
import { formatRupiah, formatDateID, percent } from '@/lib/utils';
import { CATEGORY_ICONS, type SavingsCategory } from '@/lib/types';

const ICON_MAP: Record<string, typeof PiggyBank> = {
  heart: Heart,
  home: Home,
  plane: Plane,
  shield: Shield,
  car: Car,
  sprout: Sprout,
  coins: Coins,
  graduation: GraduationCap,
  gift: Gift,
  landmark: Landmark,
  piggy: PiggyBank,
};

export function CategoryIcon({ name, size = 18, className }: { name: string; size?: number; className?: string }) {
  const Icon = ICON_MAP[name] || PiggyBank;
  return <Icon size={size} className={className} />;
}

const ICON_OPTIONS = Object.keys(ICON_MAP);
const COLOR_OPTIONS = ['#7C9A83', '#D8846B', '#8FA8C1', '#E5C687', '#A8BDA0', '#C4A5D0'];

const inputCls =
  'w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50/50 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-sage-400/40 focus:border-sage-400 transition';
const labelCls = 'block text-xs font-medium text-stone-500 mb-1.5';

export default function SavingsPage() {
  const { categories, transactions, addCategory, updateCategory, deleteCategory, allocateToCategory } = useData();
  const { notify } = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<SavingsCategory | null>(null);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('piggy');
  const [color, setColor] = useState('#7C9A83');
  const [target, setTarget] = useState<number | ''>('');
  const [targetDate, setTargetDate] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [allocFor, setAllocFor] = useState<SavingsCategory | null>(null);
  const [allocAmount, setAllocAmount] = useState<number | ''>('');
  const [allocError, setAllocError] = useState('');
  const [allocating, setAllocating] = useState(false);

  const [toDelete, setToDelete] = useState<SavingsCategory | null>(null);
  const [deleting, setDeleting] = useState(false);

  const savedByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of transactions) {
      if (t.type === 'allocation' && t.savings_category_id) {
        map.set(t.savings_category_id, (map.get(t.savings_category_id) || 0) + t.amount);
      }
    }
    return map;
  }, [transactions]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setIcon('piggy');
    setColor(COLOR_OPTIONS[0]);
    setTarget('');
    setTargetDate('');
    setDescription('');
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (c: SavingsCategory) => {
    setEditing(c);
    setName(c.name);
    setIcon(c.icon);
    setColor(c.color);
    setTarget(c.target_amount);
    setTargetDate(c.target_date || '');
    setDescription(c.description);
    setFormError('');
    setFormOpen(true);
  };

  const handleSave = async () => {
    setFormError('');
    if (!name.trim()) return setFormError('Nama kategori wajib diisi');
    if (target === '' || target < 0) return setFormError('Target nominal tidak valid');
    setSaving(true);
    const payload = {
      name: name.trim(),
      icon,
      color,
      target_amount: Number(target),
      target_date: targetDate || null,
      description: description.trim(),
    };
    const res = editing ? await updateCategory(editing.id, payload) : await addCategory(payload);
    setSaving(false);
    if (res.error) return setFormError(res.error);
    notify(editing ? 'Kategori diperbarui' : 'Kategori tabungan dibuat');
    setFormOpen(false);
  };

  const handleAllocate = async () => {
    if (!allocFor) return;
    setAllocError('');
    if (allocAmount === '' || Number(allocAmount) <= 0)
      return setAllocError('Nominal alokasi harus lebih besar dari nol');
    setAllocating(true);
    const res = await allocateToCategory(allocFor.id, Number(allocAmount));
    setAllocating(false);
    if (res.error) return setAllocError(res.error);
    notify(`Berhasil mengalokasikan ke ${allocFor.name}`);
    setAllocFor(null);
    setAllocAmount('');
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    const res = await deleteCategory(toDelete.id);
    setDeleting(false);
    setToDelete(null);
    if (res.error) notify(res.error, 'error');
    else notify('Kategori tabungan dihapus');
  };

  return (
    <div>
      <PageHeader title="Kategori Tabungan" subtitle="Kelola tujuan tabungan bersama kalian" />

      <button
        onClick={openCreate}
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sage-700 text-white text-sm font-semibold hover:bg-sage-800 transition-colors mb-6"
      >
        <Plus size={16} /> Buat Kategori
      </button>

      {categories.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-100 shadow-sm">
          <EmptyState
            icon={<Target size={24} />}
            title="Belum ada kategori tabungan"
            message="Buat kategori pertama seperti Tabungan Pernikahan, Rumah, atau Dana Darurat"
          />
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {categories.map((c) => {
            const saved = savedByCategory.get(c.id) || 0;
            const pct = percent(saved, c.target_amount);
            return (
              <div key={c.id} className="bg-white rounded-3xl p-5 border border-stone-100 shadow-sm flex flex-col">
                <div className="flex items-start justify-between mb-4">
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center text-white"
                    style={{ backgroundColor: c.color }}
                  >
                    <CategoryIcon name={c.icon} size={20} />
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => openEdit(c)}
                      className="p-2 rounded-lg text-stone-300 hover:text-sage-700 hover:bg-sage-50 transition-colors"
                      aria-label="Ubah"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => setToDelete(c)}
                      className="p-2 rounded-lg text-stone-300 hover:text-terracotta-600 hover:bg-terracotta-50 transition-colors"
                      aria-label="Hapus"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <h3 className="font-display font-semibold text-stone-900">{c.name}</h3>
                {c.description && <p className="text-xs text-stone-400 mt-0.5 line-clamp-2">{c.description}</p>}
                {c.target_date && (
                  <p className="text-xs text-stone-400 mt-1 flex items-center gap-1.5">
                    <Calendar size={12} /> Target: {formatDateID(c.target_date)}
                  </p>
                )}

                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-stone-500">Terkumpul: <strong className="text-stone-700">{formatRupiah(saved)}</strong></span>
                    <span className="font-semibold" style={{ color: c.color }}>{pct}%</span>
                  </div>
                  <ProgressBar value={pct} color={c.color} />
                  <p className="text-xs text-stone-400 mt-2">Target: {formatRupiah(c.target_amount)}</p>
                </div>

                <button
                  onClick={() => {
                    setAllocFor(c);
                    setAllocAmount('');
                    setAllocError('');
                  }}
                  className="mt-4 flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-sage-200 bg-sage-50 text-sage-800 text-sm font-medium hover:bg-sage-100 transition-colors"
                >
                  <Plus size={15} /> Alokasi dari Saldo
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Create/Edit category */}
      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Ubah Kategori' : 'Buat Kategori Tabungan'}>
        <div className="flex flex-col gap-4">
          <div>
            <label className={labelCls}>Nama Kategori</label>
            <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Tabungan Pernikahan" />
          </div>
          <div>
            <label className={labelCls}>Target Nominal</label>
            <RupiahInput value={target} onChange={setTarget} />
          </div>
          <div>
            <label className={labelCls}>Tanggal Target (opsional)</label>
            <input type="date" className={inputCls} value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Ikon</label>
            <div className="flex flex-wrap gap-2">
              {ICON_OPTIONS.map((ic) => (
                <button
                  key={ic}
                  onClick={() => setIcon(ic)}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors ${
                    icon === ic ? 'border-sage-500 bg-sage-50 text-sage-700' : 'border-stone-200 text-stone-400 hover:border-stone-300'
                  }`}
                >
                  <CategoryIcon name={ic} size={17} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className={labelCls}>Warna</label>
            <div className="flex gap-2">
              {COLOR_OPTIONS.map((cl) => (
                <button
                  key={cl}
                  onClick={() => setColor(cl)}
                  className={`w-9 h-9 rounded-full transition-transform ${color === cl ? 'ring-2 ring-offset-2 ring-stone-400 scale-110' : ''}`}
                  style={{ backgroundColor: cl }}
                  aria-label={`Warna ${cl}`}
                />
              ))}
            </div>
          </div>
          <div>
            <label className={labelCls}>Deskripsi (opsional)</label>
            <textarea className={`${inputCls} resize-none`} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Untuk apa tabungan ini?" />
          </div>
          {formError && <p className="text-sm text-terracotta-700 bg-terracotta-50 rounded-xl px-4 py-2.5">{formError}</p>}
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full py-3 rounded-xl bg-sage-700 text-white text-sm font-semibold hover:bg-sage-800 disabled:opacity-60 transition-colors"
          >
            {saving ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Buat Kategori'}
          </button>
        </div>
      </Modal>

      {/* Allocate to category */}
      <Modal open={!!allocFor} onClose={() => setAllocFor(null)} title={`Alokasi ke ${allocFor?.name || ''}`}>
        <div className="flex flex-col gap-4">
          <p className="text-sm text-stone-500 leading-relaxed">
            Dana dipindahkan dari saldo utama ke kategori tabungan ini. Ini bukan pengeluaran, hanya pemindahan dana.
          </p>
          <div>
            <label className={labelCls}>Nominal Alokasi</label>
            <RupiahInput value={allocAmount} onChange={setAllocAmount} />
          </div>
          {allocError && <p className="text-sm text-terracotta-700 bg-terracotta-50 rounded-xl px-4 py-2.5">{allocError}</p>}
          <button
            onClick={handleAllocate}
            disabled={allocating}
            className="w-full py-3 rounded-xl bg-sage-700 text-white text-sm font-semibold hover:bg-sage-800 disabled:opacity-60 transition-colors"
          >
            {allocating ? 'Memproses...' : 'Alokasikan Sekarang'}
          </button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        title="Hapus Kategori Tabungan"
        message={`Yakin ingin menghapus "${toDelete?.name}"? Riwayat alokasi terkait juga akan hilang.`}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
