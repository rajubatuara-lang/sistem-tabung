import { useEffect, useState } from 'react';
import Modal from './ui/Modal';
import RupiahInput from './ui/RupiahInput';
import { useData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from './ui/Toast';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES, type TransactionType } from '@/lib/types';
import { todayISO } from '@/lib/utils';
import { ArrowDownCircle, ArrowUpCircle, PiggyBank } from 'lucide-react';

interface TransactionModalProps {
  open: boolean;
  onClose: () => void;
  initialType?: TransactionType;
}

const TYPE_TABS: { type: TransactionType; label: string; icon: typeof ArrowDownCircle }[] = [
  { type: 'income', label: 'Pemasukan', icon: ArrowDownCircle },
  { type: 'expense', label: 'Pengeluaran', icon: ArrowUpCircle },
  { type: 'allocation', label: 'Alokasi Tabungan', icon: PiggyBank },
];

const inputCls =
  'w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50/50 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-sage-400/40 focus:border-sage-400 transition';

const labelCls = 'block text-xs font-medium text-stone-500 mb-1.5';

export default function TransactionModal({ open, onClose, initialType = 'income' }: TransactionModalProps) {
  const { addTransaction, categories, allocateToCategory, space } = useData();
  const { profile } = useAuth();
  const { notify } = useToast();

  const [type, setType] = useState<TransactionType>(initialType);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(todayISO());
  const [owner, setOwner] = useState<'me' | 'partner'>('me');
  const [savingsCategoryId, setSavingsCategoryId] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (open) {
      setType(initialType);
      setTitle('');
      setAmount('');
      setCategory(initialType === 'income' ? 'Uang Saku' : 'Makanan');
      setDate(todayISO());
      setOwner('me');
      setSavingsCategoryId('');
      setNotes('');
      setFormError('');
      setSaving(false);
    }
  }, [open, initialType]);

  const categoryOptions = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleSubmit = async () => {
    setFormError('');
    if (amount === '' || amount <= 0) {
      setFormError('Nominal tidak boleh kosong atau negatif');
      return;
    }
    if (!title.trim()) {
      setFormError('Nama transaksi wajib diisi');
      return;
    }
    if (type === 'expense' && savingsCategoryId && category === 'Lainnya') {
      setFormError('Pilih kategori pengeluaran yang valid');
      return;
    }

    setSaving(true);
    if (type === 'allocation') {
      if (!savingsCategoryId) {
        setFormError('Pilih kategori tabungan tujuan');
        setSaving(false);
        return;
      }
      const res = await allocateToCategory(savingsCategoryId, Number(amount), notes);
      setSaving(false);
      if (res.error) {
        setFormError(res.error);
        return;
      }
      notify('Alokasi tabungan berhasil dicatat');
      onClose();
      return;
    }

    const ownerName = (() => {
      if (!space) return 'Saya';
      if (owner === 'me') return profile?.full_name || 'Saya';
      const partnerName =
        profile?.full_name === space.partner1_name ? space.partner2_name : space.partner1_name;
      return partnerName || 'Pasangan';
    })();

    const res = await addTransaction({
      type,
      title: title.trim(),
      amount: Number(amount),
      category,
      owner_id: owner === 'me' ? profile?.id : undefined,
      owner_name: ownerName,
      savings_category_id: type === 'expense' && savingsCategoryId ? savingsCategoryId : null,
      transaction_date: date,
      notes,
    });
    setSaving(false);
    if (res.error) {
      setFormError(res.error);
      return;
    }
    notify(type === 'income' ? 'Pemasukan berhasil ditambahkan' : 'Pengeluaran berhasil dicatat');
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Tambah Transaksi">
      <div className="flex flex-col gap-4">
        {/* Type tabs */}
        <div className="grid grid-cols-3 gap-2">
          {TYPE_TABS.map(({ type: t, label, icon: Icon }) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setType(t);
                setCategory(t === 'income' ? 'Uang Saku' : 'Makanan');
                setSavingsCategoryId('');
              }}
              className={`flex flex-col items-center gap-1.5 py-3 rounded-2xl border text-xs font-medium transition-all ${
                type === t
                  ? 'border-sage-500 bg-sage-50 text-sage-800'
                  : 'border-stone-200 text-stone-500 hover:border-stone-300'
              }`}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </div>

        <div>
          <label className={labelCls}>Nama Transaksi</label>
          <input
            className={inputCls}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              type === 'income' ? 'Contoh: Gaji bulan ini' : type === 'expense' ? 'Contoh: Makan siang' : 'Alokasi ke tabungan'
            }
          />
        </div>

        <div>
          <label className={labelCls}>Nominal</label>
          <RupiahInput value={amount} onChange={setAmount} />
        </div>

        {type !== 'allocation' && (
          <div>
            <label className={labelCls}>Kategori</label>
            <select className={inputCls} value={category} onChange={(e) => setCategory(e.target.value)}>
              {categoryOptions.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        )}

        {type !== 'income' && (
          <div>
            <label className={labelCls}>
              {type === 'allocation' ? 'Kategori Tabungan Tujuan' : 'Sumber Dana (opsional)'}
            </label>
            <select
              className={inputCls}
              value={savingsCategoryId}
              onChange={(e) => setSavingsCategoryId(e.target.value)}
            >
              <option value="">{type === 'allocation' ? 'Pilih kategori tabungan' : 'Saldo utama'}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className={labelCls}>Tanggal</label>
          <input type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} />
        </div>

        {type !== 'allocation' && (
          <div>
            <label className={labelCls}>Pemilik Transaksi</label>
            <div className="grid grid-cols-2 gap-2">
              {(['me', 'partner'] as const).map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => setOwner(o)}
                  className={`py-2.5 rounded-xl border text-sm font-medium transition-all ${
                    owner === o
                      ? 'border-sage-500 bg-sage-50 text-sage-800'
                      : 'border-stone-200 text-stone-500 hover:border-stone-300'
                  }`}
                >
                  {o === 'me' ? (profile?.full_name || 'Saya') : (() => {
                    if (!space) return 'Pasangan';
                    return profile?.full_name === space.partner1_name ? space.partner2_name : space.partner1_name;
                  })()}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className={labelCls}>Keterangan (opsional)</label>
          <textarea
            className={`${inputCls} resize-none`}
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Tambahkan catatan..."
          />
        </div>

        {formError && (
          <p className="text-sm text-terracotta-700 bg-terracotta-50 rounded-xl px-4 py-2.5">{formError}</p>
        )}

        <button
          onClick={handleSubmit}
          disabled={saving}
          className="w-full py-3 rounded-xl bg-sage-700 text-white text-sm font-semibold hover:bg-sage-800 disabled:opacity-60 transition-colors"
        >
          {saving ? 'Menyimpan...' : 'Simpan Transaksi'}
        </button>
      </div>
    </Modal>
  );
}
