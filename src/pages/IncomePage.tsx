import { useMemo, useState } from 'react';
import { Plus, TrendingUp, Search, Trash2 } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { useTxModal } from '@/context/ModalContext';
import { useToast } from '@/components/ui/Toast';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { SectionCard, PageHeader, EmptyState } from '@/components/shared';
import { formatRupiah, formatDateID } from '@/lib/utils';
import type { Transaction } from '@/lib/types';

export default function IncomePage() {
  const { transactions, deleteTransaction, space } = useData();
  const { openModal } = useTxModal();
  const { notify } = useToast();
  const [search, setSearch] = useState('');
  const [ownerFilter, setOwnerFilter] = useState('');
  const [toDelete, setToDelete] = useState<Transaction | null>(null);
  const [deleting, setDeleting] = useState(false);

  const incomes = useMemo(
    () =>
      transactions
        .filter((t) => t.type === 'income')
        .filter((t) => t.title.toLowerCase().includes(search.toLowerCase()))
        .filter((t) => !ownerFilter || t.owner_name === ownerFilter),
    [transactions, search, ownerFilter]
  );

  const total = incomes.reduce((s, t) => s + t.amount, 0);

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    const res = await deleteTransaction(toDelete.id);
    setDeleting(false);
    setToDelete(null);
    if (res.error) notify(res.error, 'error');
    else notify('Pemasukan dihapus');
  };

  return (
    <div>
      <PageHeader title="Pemasukan" subtitle="Semua uang yang masuk ke tabungan bersama" />

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari pemasukan..."
            className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-blue-200 bg-white text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-blue-400/40 focus:border-blue-400 transition"
          />
        </div>
        <select
          value={ownerFilter}
          onChange={(e) => setOwnerFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-blue-200 bg-white text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-blue-400/40 transition"
        >
          <option value="">Semua Pemilik</option>
          <option value={space?.partner1_name}>{space?.partner1_name || 'Pasangan 1'}</option>
          <option value={space?.partner2_name}>{space?.partner2_name || 'Pasangan 2'}</option>
        </select>
        <button
          onClick={() => openModal('income')}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white text-sm font-semibold hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg shadow-green-500/30 shrink-0"
        >
          <Plus size={16} /> Tambah
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-6">
        <div className="bg-white rounded-3xl p-5 border border-green-100 shadow-sm">
          <p className="text-xs text-stone-500 font-medium">Total Pemasukan</p>
          <p className="font-display text-xl font-semibold text-green-700 mt-1">{formatRupiah(total)}</p>
        </div>
        <div className="bg-white rounded-3xl p-5 border border-blue-100 shadow-sm">
          <p className="text-xs text-stone-500 font-medium">Jumlah Catatan</p>
          <p className="font-display text-xl font-semibold text-blue-700 mt-1">{incomes.length}</p>
        </div>
      </div>

      <SectionCard>
        {incomes.length === 0 ? (
          <EmptyState
            icon={<TrendingUp size={24} />}
            title="Belum ada pemasukan"
            message="Catat pemasukan pertama kalian dengan tombol Tambah di atas"
          />
        ) : (
          <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
            <table className="w-full text-sm min-w-[640px]">
              <thead>
                <tr className="text-left text-xs text-stone-400 border-b border-stone-100">
                  <th className="py-3 font-medium">Tanggal</th>
                  <th className="py-3 font-medium">Nama</th>
                  <th className="py-3 font-medium">Kategori</th>
                  <th className="py-3 font-medium">Pemilik</th>
                  <th className="py-3 font-medium text-right">Nominal</th>
                  <th className="py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {incomes.map((t) => (
                  <tr key={t.id} className="hover:bg-stone-50/50 transition-colors">
                    <td className="py-3 text-stone-500 whitespace-nowrap">{formatDateID(t.transaction_date)}</td>
                    <td className="py-3 font-medium text-stone-800">{t.title}</td>
                    <td className="py-3 text-stone-500">{t.category}</td>
                    <td className="py-3 text-stone-500">{t.owner_name}</td>
                    <td className="py-3 text-right font-semibold text-green-700 whitespace-nowrap">{formatRupiah(t.amount)}</td>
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
        title="Hapus Pemasukan"
        message={`Yakin ingin menghapus "${toDelete?.title}"? Saldo akan menyesuaikan setelah dihapus.`}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
