import {
  LayoutDashboard,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  HeartHandshake,
  History,
  BarChart3,
  Settings,
  LogOut,
  Wallet,
} from 'lucide-react';
import type { PageKey } from '@/context/AppRoutes';
import type { Space } from '@/lib/types';

const NAV_ITEMS: { key: PageKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key: 'dashboard', label: 'Dasbor', icon: LayoutDashboard },
  { key: 'income', label: 'Pemasukan', icon: TrendingUp },
  { key: 'expense', label: 'Pengeluaran', icon: TrendingDown },
  { key: 'savings', label: 'Kategori Tabungan', icon: PiggyBank },
  { key: 'contribution', label: 'Kontribusi', icon: HeartHandshake },
  { key: 'history', label: 'Riwayat', icon: History },
  { key: 'reports', label: 'Laporan', icon: BarChart3 },
  { key: 'settings', label: 'Pengaturan', icon: Settings },
];

export default function Sidebar({
  page,
  setPage,
  onSignOut,
  space,
}: {
  page: PageKey;
  setPage: (p: PageKey) => void;
  onSignOut: () => void;
  space: Space | null;
}) {
  return (
    <aside className="hidden lg:flex flex-col fixed inset-y-0 left-0 w-64 bg-white/80 backdrop-blur-xl border-r border-blue-100/50 z-30 shadow-xl shadow-blue-500/5">
      <div className="px-6 py-6 border-b border-blue-100/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Wallet size={20} />
          </div>
          <div>
            <p className="font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 leading-tight">Tabungan Bersama</p>
            <p className="text-xs text-stone-500">{space?.name || 'Ruang Keuangan'}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
        {NAV_ITEMS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setPage(key)}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
              page === key
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30'
                : 'text-stone-600 hover:bg-blue-50 hover:text-blue-600'
            }`}
          >
            <Icon size={18} className={page === key ? 'text-white' : 'text-stone-400'} />
            {label}
          </button>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-blue-100/50">
        <button
          onClick={onSignOut}
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-stone-500 hover:bg-red-50 hover:text-red-600 transition-colors w-full"
        >
          <LogOut size={18} />
          Keluar
        </button>
      </div>
    </aside>
  );
}
