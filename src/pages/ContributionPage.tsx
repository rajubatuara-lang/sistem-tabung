import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { HeartHandshake } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { SectionCard, PageHeader, ProgressBar, EmptyState } from '@/components/shared';
import { formatRupiah, formatCompactRupiah, percent, rupiahTooltipFormatter } from '@/lib/utils';

export default function ContributionPage() {
  const { space, transactions, allocations, categories } = useData();

  const partner1 = space?.partner1_name || 'Pasangan 1';
  const partner2 = space?.partner2_name || 'Pasangan 2';

  const contributions = useMemo(() => {
    const c1 = transactions
      .filter((t) => t.type === 'income' && t.owner_name === partner1)
      .reduce((s, t) => s + t.amount, 0);
    const c2 = transactions
      .filter((t) => t.type === 'income' && t.owner_name === partner2)
      .reduce((s, t) => s + t.amount, 0);
    return { c1, c2 };
  }, [transactions, partner1, partner2]);

  const total = contributions.c1 + contributions.c2;
  const p1Pct = percent(contributions.c1, total);
  const p2Pct = percent(contributions.c2, total);

  const chartData = [
    { name: partner1, total: contributions.c1 },
    { name: partner2, total: contributions.c2 },
  ];

  const history1 = useMemo(
    () => transactions.filter((t) => t.type === 'income' && t.owner_name === partner1).slice(0, 8),
    [transactions, partner1]
  );
  const history2 = useMemo(
    () => transactions.filter((t) => t.type === 'income' && t.owner_name === partner2).slice(0, 8),
    [transactions, partner2]
  );

  if (!space) return null;

  return (
    <div>
      <PageHeader title="Kontribusi Pasangan" subtitle="Setiap pasangan berkontribusi sesuai kemampuannya" />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-3xl p-6 border border-stone-100 shadow-sm">
          <p className="text-sm text-stone-500 font-medium">{partner1}</p>
          <p className="font-display text-2xl font-semibold text-sage-700 mt-2">{formatRupiah(contributions.c1)}</p>
          <div className="mt-3">
            <div className="flex justify-between text-xs text-stone-400 mb-1.5">
              <span>Kontribusi</span>
              <span>{p1Pct}%</span>
            </div>
            <ProgressBar value={p1Pct} color="#7C9A83" />
          </div>
        </div>
        <div className="bg-white rounded-3xl p-6 border border-stone-100 shadow-sm">
          <p className="text-sm text-stone-500 font-medium">{partner2}</p>
          <p className="font-display text-2xl font-semibold text-terracotta-500 mt-2">{formatRupiah(contributions.c2)}</p>
          <div className="mt-3">
            <div className="flex justify-between text-xs text-stone-400 mb-1.5">
              <span>Kontribusi</span>
              <span>{p2Pct}%</span>
            </div>
            <ProgressBar value={p2Pct} color="#D8846B" />
          </div>
        </div>
      </div>

      <SectionCard title="Perbandingan Kontribusi" className="mb-6">
        {total === 0 ? (
          <EmptyState
            icon={<HeartHandshake size={24} />}
            title="Belum ada kontribusi"
            message="Kontribusi muncul setelah kalian mencatat pemasukan atas nama masing-masing"
          />
        ) : (
          <div className="h-64 -ml-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0EDE8" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#A8A29E' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => formatCompactRupiah(Number(v))} tick={{ fontSize: 11, fill: '#A8A29E' }} axisLine={false} tickLine={false} width={70} />
                <Tooltip formatter={rupiahTooltipFormatter} cursor={{ fill: '#F5F3EE' }} contentStyle={{ borderRadius: 16, border: '1px solid #F0EDE8' }} />
                <Bar dataKey="total" name="Total Kontribusi" radius={[10, 10, 0, 0]} maxBarSize={70}>
                  <Cell fill="#7C9A83" />
                  <Cell fill="#D8846B" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </SectionCard>

      <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
        <SectionCard title={`Riwayat Setoran ${partner1}`}>
          {history1.length === 0 ? (
            <p className="text-sm text-stone-400 py-6 text-center">Belum ada setoran</p>
          ) : (
            <div className="divide-y divide-stone-50">
              {history1.map((t) => (
                <div key={t.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-stone-800">{t.title}</p>
                    <p className="text-xs text-stone-400">{t.category}</p>
                  </div>
                  <p className="text-sm font-semibold text-sage-700">{formatRupiah(t.amount)}</p>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title={`Riwayat Setoran ${partner2}`}>
          {history2.length === 0 ? (
            <p className="text-sm text-stone-400 py-6 text-center">Belum ada setoran</p>
          ) : (
            <div className="divide-y divide-stone-50">
              {history2.map((t) => (
                <div key={t.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-stone-800">{t.title}</p>
                    <p className="text-xs text-stone-400">{t.category}</p>
                  </div>
                  <p className="text-sm font-semibold text-terracotta-600">{formatRupiah(Math.abs(t.amount))}</p>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>

      {allocations.length > 0 && (
        <SectionCard title="Riwayat Alokasi ke Tabungan" className="mt-4 sm:mt-6">
          <div className="divide-y divide-stone-50">
            {allocations.slice(0, 10).map((a) => (
              <div key={a.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium text-stone-800">
                    {categories.find((c) => c.id === a.savings_category_id)?.name || 'Kategori Tabungan'}
                  </p>
                  <p className="text-xs text-stone-400">oleh {a.owner_name}</p>
                </div>
                <p className="text-sm font-semibold text-honey-700">{formatRupiah(a.amount)}</p>
              </div>
            ))}
          </div>
        </SectionCard>
      )}
    </div>
  );
}
