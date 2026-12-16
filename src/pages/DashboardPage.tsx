import { useMemo, useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend,
} from 'recharts';
import {
  Plus, TrendingUp, TrendingDown, PiggyBank, Wallet, Target, ArrowDownCircle,
} from 'lucide-react';
import { useData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import { useTxModal } from '@/context/ModalContext';
import { usePage } from '@/context/PageContext';
import { SectionCard, ProgressBar, PageHeader, EmptyState } from '@/components/shared';
import { formatRupiah, formatCompactRupiah, MONTH_SHORT, percent, rupiahTooltipFormatter } from '@/lib/utils';

const CHART_COLORS = ['#7C9A83', '#D8846B', '#A8BDA0', '#E5C687', '#8FA8C1', '#C4A5D0'];

export default function DashboardPage() {
  const { profile } = useAuth();
  const { openModal } = useTxModal();
  const { setPage } = usePage();
  const { space, transactions, categories, totalBalance, monthlyIncome, monthlyExpense, totalAllocated, availableBalance } = useData();
  const [selected, setSelected] = useState<number | null>(null);

  const hour = new Date().getHours();
  const greeting = hour < 11 ? 'Selamat pagi' : hour < 15 ? 'Selamat siang' : hour < 18 ? 'Selamat sore' : 'Selamat malam';

  const chartData = useMemo(() => {
    const now = new Date();
    const months: { label: string; key: string; pemasukan: number; pengeluaran: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      months.push({ label: MONTH_SHORT[d.getMonth()], pemasukan: 0, pengeluaran: 0, key });
    }
    for (const t of transactions) {
      const k = t.transaction_date.slice(0, 7);
      const m = months.find((mm) => mm.key === k);
      if (!m) continue;
      if (t.type === 'income') m.pemasukan += t.amount;
      if (t.type === 'expense') m.pengeluaran += Math.abs(t.amount);
    }
    return months;
  }, [transactions]);

  const activeGoals = categories.filter((c) => !c.archived).slice(0, 3);

  const recentTransactions = useMemo(
    () => [...transactions].slice(0, 5),
    [transactions]
  );

  const partnerContributions = useMemo(() => {
    const p1 = transactions.filter((t) => t.type === 'income' && t.owner_name === space?.partner1_name).reduce((s, t) => s + t.amount, 0);
    const p2 = transactions.filter((t) => t.type === 'income' && t.owner_name === space?.partner2_name).reduce((s, t) => s + t.amount, 0);
    return [
      { name: space?.partner1_name || 'Pasangan 1', total: p1 },
      { name: space?.partner2_name || 'Pasangan 2', total: p2 },
    ];
  }, [transactions, space]);

  return (
    <div>
      <PageHeader
        title={`${greeting}${profile?.full_name ? ', ' + profile.full_name : ''}`}
        subtitle="Pantau tabungan bersama kalian di sini"
      />

      {/* Balance hero */}
      <div className="bg-gradient-to-br from-sage-700 via-sage-600 to-sage-800 rounded-3xl p-6 sm:p-8 text-white mb-6 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-white/5" />
        <div className="absolute -bottom-16 -left-6 w-56 h-56 rounded-full bg-white/5" />
        <div className="relative">
          <p className="text-sm text-white/70 flex items-center gap-2">
            <Wallet size={16} />
            Total Saldo Bersama
          </p>
          <p className="font-display text-3xl sm:text-4xl font-semibold mt-2">{formatRupiah(totalBalance)}</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-4 text-sm">
            <span className="text-white/70">Dana bebas pakai: <strong className="text-white">{formatRupiah(availableBalance)}</strong></span>
            <span className="text-white/70">Sudah dialokasikan: <strong className="text-white">{formatRupiah(totalAllocated)}</strong></span>
          </div>
          <div className="flex flex-wrap gap-3 mt-6">
            <button
              onClick={() => openModal('income')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur text-sm font-medium transition-colors"
            >
              <Plus size={16} /> Tambah Pemasukan
            </button>
            <button
              onClick={() => openModal('expense')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur text-sm font-medium transition-colors"
            >
              <Plus size={16} /> Tambah Pengeluaran
            </button>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-6">
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-stone-100 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-sage-50 text-sage-700 flex items-center justify-center mb-3">
            <TrendingUp size={18} />
          </div>
          <p className="text-xs text-stone-400">Pemasukan Bulan Ini</p>
          <p className="font-display font-semibold text-stone-900 mt-1 text-lg sm:text-xl">{formatRupiah(monthlyIncome)}</p>
        </div>
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-stone-100 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-terracotta-50 text-terracotta-600 flex items-center justify-center mb-3">
            <TrendingDown size={18} />
          </div>
          <p className="text-xs text-stone-400">Pengeluaran Bulan Ini</p>
          <p className="font-display font-semibold text-stone-900 mt-1 text-lg sm:text-xl">{formatRupiah(monthlyExpense)}</p>
        </div>
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-stone-100 shadow-sm col-span-2 lg:col-span-1">
          <div className="w-9 h-9 rounded-xl bg-honey-50 text-honey-700 flex items-center justify-center mb-3">
            <PiggyBank size={18} />
          </div>
          <p className="text-xs text-stone-400">Dana Dialokasikan</p>
          <p className="font-display font-semibold text-stone-900 mt-1 text-lg sm:text-xl">{formatRupiah(totalAllocated)}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 sm:gap-6 mb-6">
        {/* Monthly income/expense chart */}
        <SectionCard title="Pemasukan vs Pengeluaran">
          <div className="h-64 -ml-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} onClick={(e) => { if (typeof e?.activeTooltipIndex === 'number') setSelected(e.activeTooltipIndex); }}>
                <defs>
                  <linearGradient id="gIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7C9A83" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#7C9A83" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#D8846B" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#D8846B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0EDE8" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#A8A29E' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => formatCompactRupiah(Number(v))} tick={{ fontSize: 11, fill: '#A8A29E' }} axisLine={false} tickLine={false} width={70} />
                <Tooltip formatter={rupiahTooltipFormatter} contentStyle={{ borderRadius: 16, border: '1px solid #F0EDE8' }} />
                <Area type="monotone" dataKey="pemasukan" stroke="#7C9A83" strokeWidth={2.5} fill="url(#gIncome)" />
                <Area type="monotone" dataKey="pengeluaran" stroke="#D8846B" strokeWidth={2.5} fill="url(#gExpense)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        {/* Partner contributions */}
        <SectionCard title="Kontribusi Kalian">
          <div className="h-64 -ml-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={partnerContributions}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0EDE8" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#A8A29E' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => formatCompactRupiah(Number(v))} tick={{ fontSize: 11, fill: '#A8A29E' }} axisLine={false} tickLine={false} width={70} />
                <Tooltip formatter={rupiahTooltipFormatter} cursor={{ fill: '#F5F3EE' }} contentStyle={{ borderRadius: 16, border: '1px solid #F0EDE8' }} />
                <Bar dataKey="total" name="Total Setoran" fill="#7C9A83" radius={[10, 10, 0, 0]} maxBarSize={60} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>

      {/* Savings goals */}
      <SectionCard
        title="Target Tabungan Berjalan"
        action={
          <button onClick={() => setPage('savings')} className="text-sm text-sage-700 font-medium hover:text-sage-800 transition-colors">
            Lihat Semua
          </button>
        }
        className="mb-6"
      >
        {activeGoals.length === 0 ? (
          <EmptyState
            icon={<Target size={24} />}
            title="Belum ada target tabungan"
            message="Buat kategori tabungan pertama kalian untuk mulai menabung"
          />
        ) : (
          <div className="flex flex-col gap-4">
            {activeGoals.map((c, i) => {
              const saved = transactions
                .filter((t) => t.savings_category_id === c.id && (t.type === 'allocation' || t.type === 'expense'))
                .reduce((s, t) => s + Math.abs(t.amount), 0);
              const pct = percent(saved, c.target_amount);
              return (
                <div key={c.id}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-medium text-stone-700">{c.name}</span>
                    <span className="text-xs text-stone-400">{pct}% • {formatRupiah(saved)} / {formatRupiah(c.target_amount)}</span>
                  </div>
                  <ProgressBar value={pct} color={CHART_COLORS[i % CHART_COLORS.length]} />
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      {/* Recent transactions */}
      <SectionCard title="Transaksi Terbaru">
        {recentTransactions.length === 0 ? (
          <EmptyState
            icon={<ArrowDownCircle size={24} />}
            title="Belum ada transaksi"
            message="Catat pemasukan atau pengeluaran pertama kalian"
          />
        ) : (
          <div className="divide-y divide-stone-50">
            {recentTransactions.map((t) => (
              <div key={t.id} className="flex items-center gap-3 py-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  t.type === 'income' ? 'bg-sage-50 text-sage-700' : t.type === 'expense' ? 'bg-terracotta-50 text-terracotta-600' : 'bg-honey-50 text-honey-700'
                }`}>
                  {t.type === 'income' ? <TrendingUp size={16} /> : t.type === 'expense' ? <TrendingDown size={16} /> : <PiggyBank size={16} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-stone-800 truncate">{t.title}</p>
                  <p className="text-xs text-stone-400">{t.category} • {t.owner_name}</p>
                </div>
                <p className={`text-sm font-semibold shrink-0 ${
                  t.type === 'income' ? 'text-sage-700' : t.type === 'expense' ? 'text-terracotta-600' : 'text-honey-700'
                }`}>
                  {t.type === 'expense' ? '-' : '+'}{formatRupiah(t.amount).replace('Rp ', '')}
                </p>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
