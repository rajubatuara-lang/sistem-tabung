import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from './AuthContext';
import { useData } from './DataContext';
import AuthPage from '@/pages/AuthPage';
import OnboardingPage from '@/pages/OnboardingPage';
import Sidebar from '@/components/Sidebar';
import BottomNav from '@/components/BottomNav';
import DashboardPage from '@/pages/DashboardPage';
import IncomePage from '@/pages/IncomePage';
import ExpensePage from '@/pages/ExpensePage';
import SavingsPage from '@/pages/SavingsPage';
import ContributionPage from '@/pages/ContributionPage';
import HistoryPage from '@/pages/HistoryPage';
import ReportsPage from '@/pages/ReportsPage';
import SettingsPage from '@/pages/SettingsPage';
import TransactionModal from '@/components/TransactionModal';
import { TransactionModalProvider } from '@/context/ModalContext';
import { PageProvider } from '@/context/PageContext';

export type PageKey =
  | 'dashboard'
  | 'income'
  | 'expense'
  | 'savings'
  | 'contribution'
  | 'history'
  | 'reports'
  | 'settings';

export default function AppRoutes() {
  const { session, profile, loading, signOut } = useAuth();
  const { space } = useData();
  const [page, setPage] = useState<PageKey>('dashboard');
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txModalType, setTxModalType] = useState<'income' | 'expense'>('income');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-sage-600 animate-pulse" />
          <p className="text-sm text-stone-400">Memuat...</p>
        </div>
      </div>
    );
  }

  if (!session) return <AuthPage />;

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <div className="text-center">
          <p className="text-stone-600">Profil tidak ditemukan.</p>
          <button
            onClick={() => supabase.auth.signOut()}
            className="mt-3 text-sm text-sage-700 underline"
          >
            Kembali ke halaman masuk
          </button>
        </div>
      </div>
    );
  }

  if (!profile.space_id) return <OnboardingPage />;

  const openModal = (type: 'income' | 'expense') => {
    setTxModalType(type);
    setTxModalOpen(true);
  };

  return (
    <PageProvider setPage={setPage}>
    <TransactionModalProvider openModal={openModal}>
      <div className="min-h-screen bg-cream">
        <div className="flex">
          <Sidebar page={page} setPage={setPage} onSignOut={signOut} space={space} />
          <main className="flex-1 min-h-screen lg:pl-64">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-6 pb-24 lg:pb-10">
              {page === 'dashboard' && <DashboardPage />}
              {page === 'income' && <IncomePage />}
              {page === 'expense' && <ExpensePage />}
              {page === 'savings' && <SavingsPage />}
              {page === 'contribution' && <ContributionPage />}
              {page === 'history' && <HistoryPage />}
              {page === 'reports' && <ReportsPage />}
              {page === 'settings' && <SettingsPage />}
            </div>
          </main>
        </div>
        <BottomNav page={page} setPage={setPage} onQuickAdd={(t) => openModal(t)} />
        <TransactionModal
          open={txModalOpen}
          onClose={() => setTxModalOpen(false)}
          initialType={txModalType}
        />
      </div>
    </TransactionModalProvider>
    </PageProvider>
  );
}
