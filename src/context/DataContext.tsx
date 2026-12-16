import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from './AuthContext';
import { supabase } from '@/lib/supabase';
import type {
  SavingsAllocation,
  SavingsCategory,
  Space,
  Transaction,
} from '@/lib/types';

interface DataContextValue {
  space: Space | null;
  transactions: Transaction[];
  categories: SavingsCategory[];
  allocations: SavingsAllocation[];
  loading: boolean;
  refresh: () => Promise<void>;
  // balance metrics
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  totalAllocated: number;
  availableBalance: number;
  // mutations
  addTransaction: (t: Partial<Transaction> & { type: Transaction['type']; title: string; amount: number }) => Promise<{ error?: string }>;
  updateTransaction: (id: string, updates: Partial<Transaction>) => Promise<{ error?: string }>;
  deleteTransaction: (id: string) => Promise<{ error?: string }>;
  addCategory: (c: Partial<SavingsCategory> & { name: string; target_amount: number }) => Promise<{ error?: string }>;
  updateCategory: (id: string, updates: Partial<SavingsCategory>) => Promise<{ error?: string }>;
  deleteCategory: (id: string) => Promise<{ error?: string }>;
  allocateToCategory: (categoryId: string, amount: number, notes?: string) => Promise<{ error?: string }>;
  updateSpace: (updates: Partial<Space>) => Promise<{ error?: string }>;
  generateMonthlyReports: () => Promise<void>;
}

const DataContext = createContext<DataContextValue | undefined>(undefined);

function monthKey(dateStr: string): string {
  return dateStr.slice(0, 7);
}

export function DataProvider({ children }: { children: ReactNode }) {
  const { profile } = useAuth();
  const [space, setSpace] = useState<Space | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<SavingsCategory[]>([]);
  const [allocations, setAllocations] = useState<SavingsAllocation[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!profile?.space_id) {
      setSpace(null);
      setTransactions([]);
      setCategories([]);
      setAllocations([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const spaceId = profile.space_id;

    const [spaceRes, txRes, catRes, allocRes] = await Promise.all([
      supabase.from('spaces').select('*').eq('id', spaceId).maybeSingle(),
      supabase
        .from('transactions')
        .select('*')
        .eq('space_id', spaceId)
        .order('transaction_date', { ascending: false })
        .order('created_at', { ascending: false }),
      supabase
        .from('savings_categories')
        .select('*')
        .eq('space_id', spaceId)
        .order('created_at', { ascending: true }),
      supabase
        .from('savings_allocations')
        .select('*')
        .eq('space_id', spaceId)
        .order('allocated_at', { ascending: false }),
    ]);

    if (spaceRes.error) console.error('space', spaceRes.error);
    if (txRes.error) console.error('transactions', txRes.error);
    if (catRes.error) console.error('categories', catRes.error);
    if (allocRes.error) console.error('allocations', allocRes.error);

    setSpace((spaceRes.data as Space) ?? null);
    setTransactions((txRes.data as Transaction[]) ?? []);
    setCategories((catRes.data as SavingsCategory[]) ?? []);
    setAllocations((allocRes.data as SavingsAllocation[]) ?? []);
    setLoading(false);
  }, [profile?.space_id]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Realtime sync between the two partners
  useEffect(() => {
    if (!profile?.space_id) return;
    const channel = supabase
      .channel('space-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'transactions' },
        () => refresh()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'savings_categories' },
        () => refresh()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'savings_allocations' },
        () => refresh()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'spaces' },
        () => refresh()
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile?.space_id, refresh]);

  // ---- balance metrics ----
  const currentMonth = new Date().toISOString().slice(0, 7);

  const totalBalance = useMemo(
    () => transactions.reduce((s, t) => s + t.amount, 0),
    [transactions]
  );

  const monthlyIncome = useMemo(
    () =>
      transactions
        .filter((t) => t.type === 'income' && monthKey(t.transaction_date) === currentMonth)
        .reduce((s, t) => s + t.amount, 0),
    [transactions, currentMonth]
  );

  const monthlyExpense = useMemo(
    () =>
      transactions
        .filter((t) => t.type === 'expense' && monthKey(t.transaction_date) === currentMonth)
        .reduce((s, t) => s + Math.abs(t.amount), 0),
    [transactions, currentMonth]
  );

  const totalAllocated = useMemo(
    () =>
      transactions
        .filter((t) => t.type === 'allocation')
        .reduce((s, t) => s + t.amount, 0),
    [transactions]
  );

  const availableBalance = totalBalance - totalAllocated;

  // ---- mutations ----
  const addTransaction: DataContextValue['addTransaction'] = useCallback(
    async (t) => {
      if (!space) return { error: 'Ruang keuangan belum tersedia' };
      if (t.amount === undefined || isNaN(t.amount) || t.amount <= 0)
        return { error: 'Nominal harus lebih besar dari nol' };
      if (!t.title || !t.title.trim()) return { error: 'Nama transaksi wajib diisi' };

      const signed =
        t.type === 'expense' ? -Math.abs(t.amount) : Math.abs(t.amount);

      const { data: userData } = await supabase.auth.getUser();
      const ownerId = t.owner_id || userData.user?.id || '';
      const ownerName =
        t.owner_name ||
        (ownerId === profile?.id ? profile?.full_name || 'Saya' : 'Pasangan');

      const { error } = await supabase.from('transactions').insert({
        space_id: space.id,
        type: t.type,
        title: t.title.trim(),
        amount: signed,
        category: t.category || 'Lainnya',
        owner_id: ownerId,
        owner_name: ownerName,
        savings_category_id: t.savings_category_id || null,
        transaction_date: t.transaction_date || new Date().toISOString().slice(0, 10),
        notes: t.notes || '',
      });
      if (error) return { error: error.message };
      await refresh();
      return {};
    },
    [space, profile, refresh]
  );

  const updateTransaction: DataContextValue['updateTransaction'] = useCallback(
    async (id, updates) => {
      const patch: Record<string, unknown> = { ...updates };
      if (typeof patch.amount === 'number') {
        // keep sign consistent with type
        const type = (patch.type as string) || transactions.find((t) => t.id === id)?.type;
        if (type === 'expense') patch.amount = -Math.abs(patch.amount as number);
        else patch.amount = Math.abs(patch.amount as number);
      }
      const { error } = await supabase
        .from('transactions')
        .update(patch)
        .eq('id', id);
      if (error) return { error: error.message };
      await refresh();
      return {};
    },
    [transactions, refresh]
  );

  const deleteTransaction: DataContextValue['deleteTransaction'] = useCallback(
    async (id) => {
      const { error } = await supabase.from('transactions').delete().eq('id', id);
      if (error) return { error: error.message };
      await refresh();
      return {};
    },
    [refresh]
  );

  const addCategory: DataContextValue['addCategory'] = useCallback(
    async (c) => {
      if (!space) return { error: 'Ruang keuangan belum tersedia' };
      if (!c.name?.trim()) return { error: 'Nama kategori wajib diisi' };
      if (c.target_amount === undefined || isNaN(c.target_amount) || c.target_amount < 0)
        return { error: 'Target nominal tidak valid' };
      const { error } = await supabase.from('savings_categories').insert({
        space_id: space.id,
        name: c.name.trim(),
        icon: c.icon || 'piggy-bank',
        color: c.color || '#7C9A83',
        target_amount: c.target_amount,
        target_date: c.target_date || null,
        description: c.description || '',
      });
      if (error) return { error: error.message };
      await refresh();
      return {};
    },
    [space, refresh]
  );

  const updateCategory: DataContextValue['updateCategory'] = useCallback(
    async (id, updates) => {
      const { error } = await supabase
        .from('savings_categories')
        .update(updates)
        .eq('id', id);
      if (error) return { error: error.message };
      await refresh();
      return {};
    },
    [refresh]
  );

  const deleteCategory: DataContextValue['deleteCategory'] = useCallback(
    async (id) => {
      const { error } = await supabase
        .from('savings_categories')
        .delete()
        .eq('id', id);
      if (error) return { error: error.message };
      await refresh();
      return {};
    },
    [refresh]
  );

  // Allocation: moves money from the main balance into a savings category.
  // Recorded as a separate 'allocation' transaction + a savings_allocations row
  // (for per-partner contribution), NOT as an expense, to avoid double counting.
  const allocateToCategory: DataContextValue['allocateToCategory'] = useCallback(
    async (categoryId, amount, notes) => {
      if (!space) return { error: 'Ruang keuangan belum tersedia' };
      if (amount === undefined || isNaN(amount) || amount <= 0)
        return { error: 'Nominal alokasi harus lebih besar dari nol' };
      const cat = categories.find((c) => c.id === categoryId);
      if (!cat) return { error: 'Kategori tabungan tidak ditemukan' };

      const { data: userData } = await supabase.auth.getUser();
      const ownerId = userData.user?.id || '';
      const ownerName = ownerId === profile?.id ? profile?.full_name || 'Saya' : 'Pasangan';

      const txError = await supabase.from('transactions').insert({
        space_id: space.id,
        type: 'allocation',
        title: `Alokasi ke ${cat.name}`,
        amount: Math.abs(amount),
        category: cat.name,
        owner_id: ownerId,
        owner_name: ownerName,
        savings_category_id: categoryId,
        notes: notes || '',
      });
      if (txError.error) return { error: txError.error.message };

      const allocError = await supabase.from('savings_allocations').insert({
        savings_category_id: categoryId,
        space_id: space.id,
        owner_id: ownerId,
        owner_name: ownerName,
        amount: Math.abs(amount),
      });
      if (allocError.error) return { error: allocError.error.message };

      await refresh();
      return {};
    },
    [space, categories, profile, refresh]
  );

  const updateSpace: DataContextValue['updateSpace'] = useCallback(
    async (updates) => {
      if (!space) return { error: 'Ruang keuangan belum tersedia' };
      const { error } = await supabase.from('spaces').update(updates).eq('id', space.id);
      if (error) return { error: error.message };
      await refresh();
      return {};
    },
    [space, refresh]
  );

  // Rebuild the user-facing monthly summary from the ledger.
  const generateMonthlyReports = useCallback(async () => {
    if (!space) return;
    const byMonth = new Map<string, { inc: number; exp: number; alloc: number }>();
    for (const t of transactions) {
      const k = monthKey(t.transaction_date);
      if (!byMonth.has(k)) byMonth.set(k, { inc: 0, exp: 0, alloc: 0 });
      const m = byMonth.get(k)!;
      if (t.type === 'income') m.inc += t.amount;
      else if (t.type === 'expense') m.exp += Math.abs(t.amount);
      else m.alloc += t.amount;
    }
    const months = Array.from(byMonth.keys()).sort();
    let running = 0;
    for (const k of months) {
      const m = byMonth.get(k)!;
      running += m.inc - m.exp;
      const period = `${k}-01`;
      await supabase.from('monthly_reports').upsert({
        space_id: space.id,
        period,
        total_income: m.inc,
        total_expense: m.exp,
        total_allocated: m.alloc,
        closing_balance: running,
      }, { onConflict: 'space_id,period' });
    }
  }, [space, transactions]);

  const value: DataContextValue = {
    space,
    transactions,
    categories,
    allocations,
    loading,
    refresh,
    totalBalance,
    monthlyIncome,
    monthlyExpense,
    totalAllocated,
    availableBalance,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addCategory,
    updateCategory,
    deleteCategory,
    allocateToCategory,
    updateSpace,
    generateMonthlyReports,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}
