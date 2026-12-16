import { useMemo, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line,
} from 'recharts';
import { useData } from '@/context/DataContext';
import { SectionCard, PageHeader, EmptyState } from '@/components/shared';
import { formatRupiah, formatCompactRupiah, MONTH_NAMES, MONTH_SHORT, rupiahTooltipFormatter } from '@/lib/utils';

const COLORS = ['#7C9A83', '#D8846B', '#8FA8C1', '#E5C687', '#A8BDA0', '#C4A5D0', '#B0C4B1', '#E0B0A0'];

export default function ReportsPage() {
  const { space, transactions, categories } = useData();
  const [year, setYear] = useState(new Date().getFullYear());
  const [view, setView] = useState<'monthly' | 'yearly'>('monthly');

  const years = useMemo(() => {
    const ys = new Set<number>(transactions.map((t) => new Date(t.transaction_date).getFullYear()));
    ys.add(new Date().getFullYear());
    return Array.from(ys).sort();
  }, [transactions]);

  const monthlyData = useMemo(() => {
    const months: { label: string; pemasukan: number; pengeluaran: number; saldo: number }[] = [];
    for (let i = 0; i < 12; i++) {
      months.push({ label: MONTH_SHORT[i], pemasukan: 0, pengeluaran: 0, saldo: 0 });
    }
    for (const t of transactions) {
      const d = new Date(t.transaction_date + 'T00:00:00');
      if (d.getFullYear() !== year) continue;
      const m = months[d.getMonth()];
      if (!m) continue;
      if (t.type === 'income') m.pemasukan += t.amount;
      if (t.type === 'expense') m.pengeluaran += Math.abs(t.amount);
    }
    let running = 0;
    for (const m of months) {
      running += m.pemasukan - m.pengeluaran;
      m.saldo = running;
    }
    return months;
  }, [transactions, year]);

  const yearlyData = useMemo(() => {
    const byYear = new Map<number, { pemasukan: number; pengeluaran: number; saldo: number }>();
    for (const t of transactions) {
      const y = new Date(t.transaction_date).getFullYear();
      if (!byYear.has(y)) byYear.set(y, { pemasukan: 0, pengeluaran: 0, saldo: 0 });
      const row = byYear.get(y)!;
      if (t.type === 'income') row.pemasukan += t.amount;
      if (t.type === 'expense') row.pengeluaran += Math.abs(t.amount);
    }
    const yearsSorted = Array.from(byYear.keys()).sort();
    let running = 0;
    return yearsSorted.map((y) => {
      const row = byYear.get(y)!;
      running += row.pemasukan - row.pengeluaran;
      return { label: String(y), pemasukan: row.pemasukan, pengeluaran: row.pengeluaran, saldo: running };
    });
  }, [transactions]);

  const chartData = view === 'monthly' ? monthlyData : yearlyData;

  const categoryDistribution = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of transactions) {
      if (t.type === 'allocation' && t.savings_category_id) {
        const cat = categories.find((c) => c.id === t.savings_category_id);
        const key = cat?.name || 'Lainnya';
        map.set(key, (map.get(key) || 0) + t.amount);
      }
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [transactions, categories]);

  const partnerData = useMemo(() => {
    if (!space) return [];
    const p1 = transactions.filter((t) => t.type === 'income' && t.owner_name === space.partner1_name).reduce((s, t) => s + t.amount, 0);
    const p2 = transactions.filter((t) => t.type === 'income' && t.owner_name === space.partner2_name).reduce((s, t) => s + t.amount, 0);
    return [
      { name: space.partner1_name, total: p1 },
      { name: space.partner2_name, total: p2 },
    ];
  }, [transactions, space]);

  const summary = useMemo(() => {
    const inc = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const exp = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + Math.abs(t.amount), 0);
    return { inc, exp, net: inc - exp };
  }, [transactions]);

  if (!space) return null;

  return (
    <div>
      <PageHeader title="Laporan Keuangan" subtitle="Ringkasan dan analisis keuangan bersama" />

      {/* Controls */}
      <SectionCard className="mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="grid grid-cols-2 gap-2 p-1 bg-stone-100 rounded-xl">
            {(['monthly', 'yearly'] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  view === v ? 'bg-white text-sage-800 shadow-sm' : 'text-stone-500'
                }`}
              >
                {v === 'monthly' ? 'Bulanan' : 'Tahunan'}
              </button>
            ))}
          </div>
          {view === 'monthly' && (
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50/50 text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-sage-400/40 transition"
            >
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          )}
        </div>
      </SectionCard>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-6">
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-stone-100 shadow-sm">
          <p className="text-xs text-stone-400">Total Pemasukan</p>
          <p className="font-display font-semibold text-sage-700 mt-1 text-base sm:text-xl">{formatRupiah(summary.inc)}</p>
        </div>
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-stone-100 shadow-sm">
          <p className="text-xs text-stone-400">Total Pengeluaran</p>
          <p className="font-display font-semibold text-terracotta-600 mt-1 text-base sm:text-xl">{formatRupiah(summary.exp)}</p>
        </div>
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-stone-100 shadow-sm">
          <p className="text-xs text-stone-400">Saldo Bersih</p>
          <p className={`font-display font-semibold mt-1 text-base sm:text-xl ${summary.net >= 0 ? 'text-stone-900' : 'text-terracotta-600'}`}>{formatRupiah(summary.net)}</p>
        </div>
      </div>

      {transactions.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-100 shadow-sm">
          <EmptyState icon={null} title="Belum ada data" message="Laporan akan muncul setelah kalian mencatat transaksi" />
        </div>
      ) : (
        <div className="flex flex-col gap-4 sm:gap-6">
          <SectionCard title="Perkembangan Saldo Tabungan">
            <div className="h-64 -ml-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0EDE8" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#A8A29E' }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(v) => formatCompactRupiah(Number(v))} tick={{ fontSize: 11, fill: '#A8A29E' }} axisLine={false} tickLine={false} width={70} />
                  <Tooltip formatter={rupiahTooltipFormatter} contentStyle={{ borderRadius: 16, border: '1px solid #F0EDE8' }} />
                  <Line type="monotone" dataKey="saldo" name="Saldo" stroke="#7C9A83" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>

          <SectionCard title="Pemasukan vs Pengeluaran">
            <div className="h-64 -ml-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0EDE8" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#A8A29E' }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(v) => formatCompactRupiah(Number(v))} tick={{ fontSize: 11, fill: '#A8A29E' }} axisLine={false} tickLine={false} width={70} />
                  <Tooltip formatter={rupiahTooltipFormatter} cursor={{ fill: '#F5F3EE' }} contentStyle={{ borderRadius: 16, border: '1px solid #F0EDE8' }} />
                  <Legend />
                  <Bar dataKey="pemasukan" name="Pemasukan" fill="#7C9A83" radius={[6, 6, 0, 0]} maxBarSize={30} />
                  <Bar dataKey="pengeluaran" name="Pengeluaran" fill="#D8846B" radius={[6, 6, 0, 0]} maxBarSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>

          <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
            <SectionCard title="Distribusi Dana per Kategori Tabungan">
              {categoryDistribution.length === 0 ? (
                <p className="text-sm text-stone-400 py-6 text-center">Belum ada alokasi tabungan</p>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryDistribution}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={85}
                        paddingAngle={3}
                      >
                        {categoryDistribution.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={rupiahTooltipFormatter} contentStyle={{ borderRadius: 16, border: '1px solid #F0EDE8' }} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </SectionCard>

            <SectionCard title="Perbandingan Kontribusi">
              <div className="h-64 -ml-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={partnerData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F0EDE8" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#A8A29E' }} axisLine={false} tickLine={false} />
                    <YAxis tickFormatter={(v) => formatCompactRupiah(Number(v))} tick={{ fontSize: 11, fill: '#A8A29E' }} axisLine={false} tickLine={false} width={70} />
                    <Tooltip formatter={rupiahTooltipFormatter} cursor={{ fill: '#F5F3EE' }} contentStyle={{ borderRadius: 16, border: '1px solid #F0EDE8' }} />
                    <Bar dataKey="total" name="Total Kontribusi" fill="#8FA8C1" radius={[10, 10, 0, 0]} maxBarSize={70} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </SectionCard>
          </div>

          {/* Monthly summary table */}
          {view === 'monthly' && (
            <SectionCard title={`Ringkasan Bulanan ${year}`}>
              <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
                <table className="w-full text-sm min-w-[560px]">
                  <thead>
                    <tr className="text-left text-xs text-stone-400 border-b border-stone-100">
                      <th className="py-3 font-medium">Bulan</th>
                      <th className="py-3 font-medium text-right">Pemasukan</th>
                      <th className="py-3 font-medium text-right">Pengeluaran</th>
                      <th className="py-3 font-medium text-right">Selisih</th>
                      <th className="py-3 font-medium text-right">Saldo Akhir</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-50">
                    {monthlyData.map((m, i) => (
                      <tr key={i} className="hover:bg-stone-50/50 transition-colors">
                        <td className="py-3 font-medium text-stone-800">{MONTH_NAMES[i]}</td>
                        <td className="py-3 text-right text-sage-700">{m.pemasukan ? formatRupiah(m.pemasukan) : '-'}</td>
                        <td className="py-3 text-right text-terracotta-600">{m.pengeluaran ? formatRupiah(m.pengeluaran) : '-'}</td>
                        <td className={`py-3 text-right ${m.pemasukan - m.pengeluaran >= 0 ? 'text-stone-700' : 'text-terracotta-600'}`}>
                          {m.pemasukan || m.pengeluaran ? formatRupiah(m.pemasukan - m.pengeluaran) : '-'}
                        </td>
                        <td className="py-3 text-right font-semibold text-stone-800">{formatRupiah(m.saldo)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </SectionCard>
          )}
        </div>
      )}
    </div>
  );
}
