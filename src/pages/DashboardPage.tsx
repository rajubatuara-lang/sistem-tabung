import { useMemo, useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend,
} from 'recharts';
import {
  Plus, TrendingUp, TrendingDown, PiggyBank, Wallet, Target, ArrowDownCircle, Sparkles, ArrowUpRight, ArrowDownRight,
} from 'lucide-react';
import { useData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import { useTxModal } from '@/context/ModalContext';
import { usePage } from '@/context/PageContext';
import { SectionCard, ProgressBar, PageHeader, EmptyState } from '@/components/shared';
import { formatRupiah, formatCompactRupiah, MONTH_SHORT, percent, rupiahTooltipFormatter } from '@/lib/utils';

const CHART_COLORS = ['#3B82F6', '#60A5FA', '#93C5FD', '#DBEAFE', '#8B5CF6', '#A78BFA'];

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
    <div className="space-y-6">
      {/* Header with greeting */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 bg-clip-text text-transparent">
            {greeting}{profile?.full_name ? ', ' + profile.full_name : ''}! 👋
          </h1>
          <p className="text-stone-500 mt-1">Kelola keuangan kalian dengan bijak</p>
        </div>
        <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100">
          <Sparkles size={18} className="text-blue-600" />
          <span className="text-sm font-medium text-blue-900">{space?.name || 'Keuangan Bersama'}</span>
        </div>
      </div>

      {/* Balance hero card with gradient */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 p-8 text-white shadow-2xl shadow-blue-500/30">
        {/* Decorative elements */}
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-56 h-56 rounded-full bg-indigo-400/20 blur-2xl" />
        <div className="absolute top-10 right-32 w-32 h-32 rounded-full bg-purple-400/10 blur-xl" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-2 rounded-xl bg-white/10 backdrop-blur">
              <Wallet size={20} />
            </div>
            <span className="text-blue-100 text-sm font-medium">Total Saldo Bersama</span>
          </div>
          
          <div className="mb-6">
            <p className="text-5xl font-bold mb-2 tracking-tight">{formatRupiah(totalBalance)}</p>
            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-400" />
                <span className="text-blue-100">Tersedia</span>
                <span className="font-semibold">{formatRupiah(availableBalance)}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-yellow-400" />
                <span className="text-blue-100">Dialokasikan</span>
                <span className="font-semibold">{formatRupiah(totalAllocated)}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => openModal('income')}
              className="group flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-blue-600 hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl font-semibold"
            >
              <Plus size={18} className="group-hover:rotate-90 transition-transform" />
              Tambah Pemasukan
            </button>
            <button
              onClick={() => openModal('expense')}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 backdrop-blur hover:bg-white/20 transition-all border border-white/20 font-medium"
            >
              <Plus size={18} />
              Tambah Pengeluaran
            </button>
          </div>
        </div>
      </div>

      {/* Stats cards with gradient */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Income Card */}
        <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-green-50 to-emerald-50 p-6 border border-green-100 hover:shadow-xl transition-all cursor-pointer">
          <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-green-200/30 group-hover:scale-150 transition-transform duration-500" />
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/30">
                <TrendingUp size={24} />
              </div>
              <div className="flex items-center gap-1 text-green-600 text-sm font-medium">
                <ArrowUpRight size={16} />
                <span>+12%</span>
              </div>
            </div>
            <p className="text-sm text-green-700 font-medium mb-1">Pemasukan Bulan Ini</p>
            <p className="text-2xl font-bold text-green-900">{formatRupiah(monthlyIncome)}</p>
          </div>
        </div>

        {/* Expense Card */}
        <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-50 to-red-50 p-6 border border-orange-100 hover:shadow-xl transition-all cursor-pointer">
          <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-orange-200/30 group-hover:scale-150 transition-transform duration-500" />
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 text-white shadow-lg shadow-orange-500/30">
                <TrendingDown size={24} />
              </div>
              <div className="flex items-center gap-1 text-orange-600 text-sm font-medium">
                <ArrowDownRight size={16} />
                <span>-8%</span>
              </div>
            </div>
            <p className="text-sm text-orange-700 font-medium mb-1">Pengeluaran Bulan Ini</p>
            <p className="text-2xl font-bold text-orange-900">{formatRupiah(monthlyExpense)}</p>
          </div>
        </div>

        {/* Savings Card */}
        <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-50 to-pink-50 p-6 border border-purple-100 hover:shadow-xl transition-all cursor-pointer">
          <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-purple-200/30 group-hover:scale-150 transition-transform duration-500" />
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 text-white shadow-lg shadow-purple-500/30">
                <PiggyBank size={24} />
              </div>
              <div className="flex items-center gap-1 text-purple-600 text-sm font-medium">
                <Sparkles size={16} />
              </div>
            </div>
            <p className="text-sm text-purple-700 font-medium mb-1">Dana Dialokasikan</p>
            <p className="text-2xl font-bold text-purple-900">{formatRupiah(totalAllocated)}</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Chart 1: Income vs Expense */}
        <div className="rounded-2xl bg-white p-6 border border-stone-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-stone-800">Trend Keuangan</h3>
            <div className="flex items-center gap-4 text-xs font-medium">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-gradient-to-r from-blue-500 to-blue-600" />
                <span className="text-stone-600">Pemasukan</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-gradient-to-r from-orange-500 to-red-600" />
                <span className="text-stone-600">Pengeluaran</span>
              </div>
            </div>
          </div>
          <div className="h-64 -ml-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="gIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity={0.05} />
                  </linearGradient>
                  <linearGradient id="gExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F97316" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#F97316" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => formatCompactRupiah(Number(v))} tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} width={70} />
                <Tooltip formatter={rupiahTooltipFormatter} contentStyle={{ borderRadius: 16, border: '1px solid #E5E7EB', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Area type="monotone" dataKey="pemasukan" stroke="#3B82F6" strokeWidth={3} fill="url(#gIncome)" />
                <Area type="monotone" dataKey="pengeluaran" stroke="#F97316" strokeWidth={3} fill="url(#gExpense)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Partner Contributions */}
        <div className="rounded-2xl bg-white p-6 border border-stone-100 shadow-sm">
          <h3 className="text-lg font-bold text-stone-800 mb-6">Kontribusi Kalian</h3>
          <div className="h-64 -ml-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={partnerContributions}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#6366F1" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => formatCompactRupiah(Number(v))} tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} width={70} />
                <Tooltip formatter={rupiahTooltipFormatter} cursor={{ fill: '#F9FAFB' }} contentStyle={{ borderRadius: 16, border: '1px solid #E5E7EB', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="total" name="Total Setoran" fill="url(#barGradient)" radius={[12, 12, 0, 0]} maxBarSize={80} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Savings Goals */}
      <div className="rounded-2xl bg-white p-6 border border-stone-100 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-stone-800">Target Tabungan</h3>
          <button onClick={() => setPage('savings')} className="text-sm text-blue-600 font-medium hover:text-blue-700 transition-colors">
            Lihat Semua →
          </button>
        </div>
        
        {activeGoals.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center mx-auto mb-4">
              <Target size={32} className="text-blue-600" />
            </div>
            <p className="font-semibold text-stone-800 mb-1">Belum ada target tabungan</p>
            <p className="text-sm text-stone-500">Buat kategori tabungan pertama kalian</p>
          </div>
        ) : (
          <div className="space-y-5">
            {activeGoals.map((c, i) => {
              const saved = transactions
                .filter((t) => t.savings_category_id === c.id && (t.type === 'allocation' || t.type === 'expense'))
                .reduce((s, t) => s + Math.abs(t.amount), 0);
              const pct = percent(saved, c.target_amount);
              return (
                <div key={c.id} className="group p-4 rounded-xl bg-gradient-to-r from-stone-50 to-blue-50/30 hover:shadow-md transition-all border border-stone-100">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-stone-800">{c.name}</p>
                      <p className="text-xs text-stone-500 mt-0.5">{formatRupiah(saved)} dari {formatRupiah(c.target_amount)}</p>
                    </div>
                    <div className="text-right">
                      <span className="inline-block px-3 py-1 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-bold">
                        {pct}%
                      </span>
                    </div>
                  </div>
                  <div className="relative h-3 bg-stone-200 rounded-full overflow-hidden">
                    <div 
                      className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 transition-all duration-500 shadow-lg shadow-blue-500/50"
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Transactions */}
      <div className="rounded-2xl bg-white p-6 border border-stone-100 shadow-sm">
        <h3 className="text-lg font-bold text-stone-800 mb-6">Transaksi Terbaru</h3>
        
        {recentTransactions.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center mx-auto mb-4">
              <ArrowDownCircle size={32} className="text-blue-600" />
            </div>
            <p className="font-semibold text-stone-800 mb-1">Belum ada transaksi</p>
            <p className="text-sm text-stone-500">Catat pemasukan atau pengeluaran pertama kalian</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentTransactions.map((t) => (
              <div key={t.id} className="group flex items-center gap-4 p-4 rounded-xl hover:bg-gradient-to-r hover:from-stone-50 hover:to-blue-50/30 transition-all border border-transparent hover:border-blue-100">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-lg ${
                  t.type === 'income' 
                    ? 'bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-green-500/30' 
                    : t.type === 'expense' 
                    ? 'bg-gradient-to-br from-orange-500 to-red-600 text-white shadow-orange-500/30' 
                    : 'bg-gradient-to-br from-purple-500 to-pink-600 text-white shadow-purple-500/30'
                }`}>
                  {t.type === 'income' ? <TrendingUp size={20} /> : t.type === 'expense' ? <TrendingDown size={20} /> : <PiggyBank size={20} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-stone-800 truncate">{t.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-stone-500">{t.category}</span>
                    <span className="text-xs text-stone-300">•</span>
                    <span className="text-xs text-stone-500">{t.owner_name}</span>
                  </div>
                </div>
                <p className={`text-lg font-bold shrink-0 ${
                  t.type === 'income' ? 'text-green-600' : t.type === 'expense' ? 'text-red-600' : 'text-purple-600'
                }`}>
                  {t.type === 'expense' ? '-' : '+'}{formatRupiah(t.amount).replace('Rp ', '')}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
