import { useMemo, useState } from 'react';
import { Search, History, Trash2, TrendingUp, TrendingDown, PiggyBank } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { useToast } from '@/components/ui/Toast';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { SectionCard, PageHeader, EmptyState } from '@/components/shared';
import { formatRupiah, formatDateID } from '@/lib/utils';
import type { Transaction } from '@/lib/types';

const TYPE_LABEL: Record<string, string> = {
  income: 'Pemasukan',
  expense: 'Pengeluaran',
  allocation: 'Alokasi Tabungan',
};

export default function HistoryPage() {
  const { transactions, categories, deleteTransaction, space } = useData();
  const { notify } = useToast();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [ownerFilter, setOwnerFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [toDelete, setToDelete] = useState<Transaction | null>(null);
  const [deleting, setDeleting] = useState(false);

  const catName = (id: string | null) => categories.find((c) => c.id === id)?.name;

  const allCategories = useMemo(
    () => Array.from(new Set(transactions.map((t) => t.category))).sort(),
    [transactions]
  );

  const filtered = useMemo(
    () =>
      transactions
        .filter((t) => t.title.toLowerCase().includes(search.toLowerCase()))
        .filter((t) => !typeFilter || t.type === typeFilter)
        .filter((t) => !categoryFilter || t.category === categoryFilter)
        .filter((t) => !ownerFilter || t.owner_name === ownerFilter)
        .filter((t) => !dateFrom || t.transaction_date >= dateFrom)
        .filter((t) => !dateTo || t.transaction_date <= dateTo),
    [transactions, search, typeFilter, categoryFilter, ownerFilter, dateFrom, dateTo]
  );

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    const res = await deleteTransaction(toDelete.id);
    setDeleting(false);
    setToDelete(null);
    if (res.error) notify(res.error, 'error');
    else notify('Transaksi dihapus');
  };

  const resetFilters = () => {
    setSearch('');
    setTypeFilter('');
    setCategoryFilter('');
    setOwnerFilter('');
    setDateFrom('');
    setDateTo('');
  };

  return (
    <div>
      <PageHeader title="Riwayat Transaksi" subtitle="Semua catatan pemasukan, pengeluaran, dan alokasi tabungan" />

      <SectionCard className="mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="relative lg:col-span-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari transaksi..."
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50/50 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-sage-400/40 transition"
            />
          </div>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50/50 text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-sage-400/40 transition">
            <option value="">Semua Jenis</option>
            <option value="income">Pemasukan</option>
            <option value="expense">Pengeluaran</option>
            <option value="allocation">Alokasi Tabungan</option>
          </select>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50/50 text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-sage-400/40 transition">
            <option value="">Semua Kategori</option>
            {allCategories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select value={ownerFilter} onChange={(e) => setOwnerFilter(e.target.value)} className="px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50/50 text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-sage-400/40 transition">
            <option value="">Semua Pemilik</option>
            <option value={space?.partner1_name}>{space?.partner1_name || 'Pasangan 1'}</option>
            <option value={space?.partner2_name}>{space?.partner2_name || 'Pasangan 2'}</option>
          </select>
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50/50 text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-sage-400/40 transition" />
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50/50 text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-sage-400/40 transition" />
        </div>
        {(search || typeFilter || categoryFilter || ownerFilter || dateFrom || dateTo) && (
          <button onClick={resetFilters} className="mt-3 text-xs font-medium text-sage-700 hover:text-sage-800 transition-colors">
            Reset filter
          </button>
        )}
      </SectionCard>

      <SectionCard>
        {filtered.length === 0 ? (
          <EmptyState
            icon={<History size={24} />}
            title="Tidak ada transaksi"
            message={transactions.length === 0 ? 'Belum ada transaksi tercatat' : 'Tidak ada transaksi yang cocok dengan filter'}
          />
        ) : (
          <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
            <table className="w-full text-sm min-w-[760px]">
              <thead>
                <tr className="text-left text-xs text-stone-400 border-b border-stone-100">
                  <th className="py-3 font-medium">Tanggal</th>
                  <th className="py-3 font-medium">Nama</th>
                  <th className="py-3 font-medium">Kategori</th>
                  <th className="py-3 font-medium">Jenis</th>
                  <th className="py-3 font-medium">Pemilik</th>
                  <th className="py-3 font-medium text-right">Nominal</th>
                  <th className="py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-stone-50/50 transition-colors">
                    <td className="py-3 text-stone-500 whitespace-nowrap">{formatDateID(t.transaction_date)}</td>
                    <td className="py-3 font-medium text-stone-800">{t.title}</td>
                    <td className="py-3 text-stone-500">{t.category}</td>
                    <td className="py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                        t.type === 'income' ? 'bg-sage-50 text-sage-700' : t.type === 'expense' ? 'bg-terracotta-50 text-terracotta-700' : 'bg-honey-50 text-honey-700'
                      }`}>
                        {t.type === 'income' ? <TrendingUp size={11} /> : t.type === 'expense' ? <TrendingDown size={11} /> : <PiggyBank size={11} />}
                        {TYPE_LABEL[t.type]}
                      </span>
                    </td>
                    <td className="py-3 text-stone-500">{t.owner_name}</td>
                    <td className={`py-3 text-right font-semibold whitespace-nowrap ${
                      t.type === 'income' ? 'text-sage-700' : t.type === 'expense' ? 'text-terracotta-600' : 'text-honey-700'
                    }`}>
                      {t.type === 'expense' ? '-' : '+'}{formatRupiah(Math.abs(t.amount)).replace('Rp ', '')}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => setToDelete(t)}
                        className="p-2 rounded-lg text-stone-300 hover:text-terracotta-600 hover:bg-terracotta-50 transition-colors"
                        aria-label="Hapus"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      <ConfirmDialog
        open={!!toDelete}
        title="Hapus Transaksi"
        message={`Yakin ingin menghapus "${toDelete?.title}"? Saldo akan menyesuaikan setelah dihapus.`}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
