import {
  LayoutDashboard,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Plus,
  MoreHorizontal,
} from 'lucide-react';
import { useState } from 'react';
import type { PageKey } from '@/context/AppRoutes';

const MAIN_ITEMS: { key: PageKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key: 'dashboard', label: 'Dasbor', icon: LayoutDashboard },
  { key: 'income', label: 'Masuk', icon: TrendingUp },
  { key: 'expense', label: 'Keluar', icon: TrendingDown },
  { key: 'savings', label: 'Tabungan', icon: PiggyBank },
];

export default function BottomNav({
  page,
  setPage,
  onQuickAdd,
}: {
  page: PageKey;
  setPage: (p: PageKey) => void;
  onQuickAdd: (type: 'income' | 'expense') => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const moreItems: { key: PageKey; label: string }[] = [
    { key: 'contribution', label: 'Kontribusi' },
    { key: 'history', label: 'Riwayat' },
    { key: 'reports', label: 'Laporan' },
    { key: 'settings', label: 'Pengaturan' },
  ];

  return (
    <>
      {/* expandable more menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setMenuOpen(false)}>
          <div className="absolute inset-0 bg-stone-900/30 backdrop-blur-sm" />
          <div className="absolute bottom-20 left-1/2 -translate-x-1/2 w-56 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-blue-100/50 py-2 animate-slide-up">
            {moreItems.map((item) => (
              <button
                key={item.key}
                onClick={() => {
                  setPage(item.key);
                  setMenuOpen(false);
                }}
                className={`w-full text-left px-5 py-3 text-sm font-medium transition-colors ${
                  page === item.key ? 'text-blue-600 bg-blue-50' : 'text-stone-600 hover:bg-blue-50/50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <nav className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/80 backdrop-blur-xl border-t border-blue-100/50 pb-[env(safe-area-inset-bottom)] shadow-2xl shadow-blue-500/10">
        <div className="flex items-center justify-around px-2 py-2">
          {MAIN_ITEMS.slice(0, 2).map(({ key, label, icon: Icon }) => (
            <NavButton key={key} active={page === key} label={label} onClick={() => setPage(key)}>
              <Icon size={20} />
            </NavButton>
          ))}

          <div className="flex flex-col items-center gap-1 -mt-6">
            <div className="flex gap-2">
              <button
                onClick={() => onQuickAdd('income')}
                className="w-11 h-11 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 text-white flex items-center justify-center shadow-lg shadow-green-500/40 active:scale-95 transition-transform"
                aria-label="Tambah pemasukan"
              >
                <Plus size={18} />
              </button>
              <button
                onClick={() => onQuickAdd('expense')}
                className="w-11 h-11 rounded-full bg-gradient-to-br from-orange-500 to-red-600 text-white flex items-center justify-center shadow-lg shadow-orange-500/40 active:scale-95 transition-transform"
                aria-label="Tambah pengeluaran"
              >
                <TrendingDown size={18} />
              </button>
            </div>
          </div>

          {MAIN_ITEMS.slice(2).map(({ key, label, icon: Icon }) => (
            <NavButton key={key} active={page === key} label={label} onClick={() => setPage(key)}>
              <Icon size={20} />
            </NavButton>
          ))}

          <NavButton active={moreItems.some((i) => i.key === page)} label="Lainnya" onClick={() => setMenuOpen(true)}>
            <MoreHorizontal size={20} />
          </NavButton>
        </div>
      </nav>
    </>
  );
}

function NavButton({
  active,
  label,
  onClick,
  children,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-colors ${
        active ? 'text-blue-600' : 'text-stone-400'
      }`}
    >
      {children}
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
}
