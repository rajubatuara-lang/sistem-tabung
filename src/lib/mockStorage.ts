import type { Transaction, SavingsCategory, SavingsAllocation } from './types';

const STORAGE_KEYS = {
  TRANSACTIONS: 'tabungan_bersama_transactions',
  CATEGORIES: 'tabungan_bersama_categories',
  ALLOCATIONS: 'tabungan_bersama_allocations',
};

// Local storage helpers for mock mode
export const mockStorage = {
  // Transactions
  getTransactions: (): Transaction[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveTransactions: (transactions: Transaction[]) => {
    try {
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
    } catch (e) {
      console.error('Failed to save transactions:', e);
    }
  },

  addTransaction: (transaction: Partial<Transaction> & { type: Transaction['type']; title: string; amount: number }) => {
    const transactions = mockStorage.getTransactions();
    const newTransaction: Transaction = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      space_id: 'mock-space-1',
      type: transaction.type,
      title: transaction.title,
      amount: transaction.amount,
      category: transaction.category || 'Lainnya',
      owner_id: transaction.owner_id || 'mock-user-1',
      owner_name: transaction.owner_name || 'Raju',
      savings_category_id: transaction.savings_category_id || null,
      transaction_date: transaction.transaction_date || new Date().toISOString().slice(0, 10),
      notes: transaction.notes || '',
      created_at: new Date().toISOString(),
    };
    transactions.push(newTransaction);
    mockStorage.saveTransactions(transactions);
    return newTransaction;
  },

  updateTransaction: (id: string, updates: Partial<Transaction>) => {
    const transactions = mockStorage.getTransactions();
    const index = transactions.findIndex(t => t.id === id);
    if (index >= 0) {
      transactions[index] = { ...transactions[index], ...updates };
      mockStorage.saveTransactions(transactions);
      return transactions[index];
    }
    return null;
  },

  deleteTransaction: (id: string) => {
    const transactions = mockStorage.getTransactions();
    const filtered = transactions.filter(t => t.id !== id);
    mockStorage.saveTransactions(filtered);
    return filtered.length < transactions.length;
  },

  // Categories
  getCategories: (): SavingsCategory[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveCategories: (categories: SavingsCategory[]) => {
    try {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    } catch (e) {
      console.error('Failed to save categories:', e);
    }
  },

  addCategory: (category: Partial<SavingsCategory> & { name: string; target_amount: number }) => {
    const categories = mockStorage.getCategories();
    const newCategory: SavingsCategory = {
      id: `cat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      space_id: 'mock-space-1',
      name: category.name,
      icon: category.icon || 'piggy-bank',
      color: category.color || '#3B82F6',
      target_amount: category.target_amount,
      target_date: category.target_date || null,
      description: category.description || '',
      archived: false,
      created_at: new Date().toISOString(),
    };
    categories.push(newCategory);
    mockStorage.saveCategories(categories);
    return newCategory;
  },

  updateCategory: (id: string, updates: Partial<SavingsCategory>) => {
    const categories = mockStorage.getCategories();
    const index = categories.findIndex(c => c.id === id);
    if (index >= 0) {
      categories[index] = { ...categories[index], ...updates };
      mockStorage.saveCategories(categories);
      return categories[index];
    }
    return null;
  },

  deleteCategory: (id: string) => {
    const categories = mockStorage.getCategories();
    const filtered = categories.filter(c => c.id !== id);
    mockStorage.saveCategories(filtered);
    return filtered.length < categories.length;
  },

  // Allocations
  getAllocations: (): SavingsAllocation[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ALLOCATIONS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveAllocations: (allocations: SavingsAllocation[]) => {
    try {
      localStorage.setItem(STORAGE_KEYS.ALLOCATIONS, JSON.stringify(allocations));
    } catch (e) {
      console.error('Failed to save allocations:', e);
    }
  },

  addAllocation: (allocation: Partial<SavingsAllocation> & { savings_category_id: string; amount: number }) => {
    const allocations = mockStorage.getAllocations();
    const newAllocation: SavingsAllocation = {
      id: `alloc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      savings_category_id: allocation.savings_category_id,
      space_id: 'mock-space-1',
      owner_id: allocation.owner_id || 'mock-user-1',
      owner_name: allocation.owner_name || 'Raju',
      amount: allocation.amount,
      allocated_at: new Date().toISOString(),
    };
    allocations.push(newAllocation);
    mockStorage.saveAllocations(allocations);
    return newAllocation;
  },

  // Clear all data
  clearAll: () => {
    Object.values(STORAGE_KEYS).forEach(key => {
      try {
        localStorage.removeItem(key);
      } catch (e) {
        console.error(`Failed to clear ${key}:`, e);
      }
    });
  },
};
