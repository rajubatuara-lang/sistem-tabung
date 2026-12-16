export type TransactionType = 'income' | 'expense' | 'allocation';

export interface Space {
  id: string;
  name: string;
  invite_code: string;
  partner1_name: string;
  partner2_name: string;
  created_at: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  space_id: string | null;
  created_at: string;
}

export interface Transaction {
  id: string;
  space_id: string;
  type: TransactionType;
  title: string;
  amount: number;
  category: string;
  owner_id: string;
  owner_name: string;
  savings_category_id: string | null;
  transaction_date: string;
  notes: string;
  created_at: string;
}

export interface SavingsCategory {
  id: string;
  space_id: string;
  name: string;
  icon: string;
  color: string;
  target_amount: number;
  target_date: string | null;
  description: string;
  archived: boolean;
  created_at: string;
}

export interface SavingsAllocation {
  id: string;
  savings_category_id: string;
  space_id: string;
  owner_id: string;
  owner_name: string;
  amount: number;
  allocated_at: string;
}

export interface MonthlyReport {
  id: string;
  space_id: string;
  period: string;
  total_income: number;
  total_expense: number;
  total_allocated: number;
  closing_balance: number;
  partner1_contribution: number;
  partner2_contribution: number;
  generated_at: string;
}

export const INCOME_CATEGORIES = [
  'Uang Saku',
  'Gaji',
  'Freelance',
  'Bonus',
  'Hadiah',
  'Lainnya',
] as const;

export const EXPENSE_CATEGORIES = [
  'Makanan',
  'Transportasi',
  'Hiburan',
  'Kebutuhan Kuliah',
  'Belanja',
  'Hadiah',
  'Liburan',
  'Lainnya',
] as const;

export const CATEGORY_ICONS: Record<string, string> = {
  'Tabungan Pernikahan': 'heart',
  'Tabungan Rumah': 'home',
  'Tabungan Liburan': 'plane',
  'Dana Darurat': 'shield',
  'Tabungan Kendaraan': 'car',
  'Tabungan Masa Depan': 'sprout',
};
