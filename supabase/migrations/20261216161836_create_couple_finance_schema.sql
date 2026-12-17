/*
# Tabungan Bersama – couple finance schema

1. New Tables
- `spaces` – shared couple finance room.
  - `id` (uuid, pk), `name` (text), `invite_code` (text, unique, 8 chars),
    `partner1_name`, `partner2_name` (text), `created_at`.
- `profiles` – one row per auth user, linked to a space.
  - `id` (uuid, pk, = auth.users.id), `email`, `full_name`, `space_id` (nullable uuid fk → spaces),
    `created_at`.
- `savings_categories` – named savings goals (created before transactions to satisfy FK order).
  - `id` (uuid, pk), `space_id` (fk), `name`, `icon` (text), `color` (text),
    `target_amount` (numeric), `target_date` (nullable date), `description` (text),
    `archived` (boolean), `created_at`.
- `transactions` – single ledger for all money movements.
  - `id` (uuid, pk), `space_id` (uuid fk, NOT NULL),
    `type` (text: 'income' | 'expense' | 'allocation' — allocation = main balance → savings
    category transfer, non-consumptive, excluded from spending totals),
    `title` (text), `amount` (numeric, signed: income/allocation positive, expense negative),
    `category` (text), `owner_id` (uuid = partner who made it, fk profiles),
    `owner_name` (text snapshot), `savings_category_id` (nullable uuid fk → savings_categories,
    set for allocation and for expenses paid from a savings category),
    `transaction_date` (date), `notes` (text), `created_at`.
- `savings_allocations` – per-partner money added into a savings category (for contribution stats).
  - `id` (uuid, pk), `savings_category_id` (fk), `space_id` (fk), `owner_id` (fk profiles),
    `owner_name`, `amount` (numeric), `allocated_at` (timestamptz).
- `monthly_reports` – user-facing monthly summary.
  - `id` (uuid, pk), `space_id` (fk), `period` (date, first of month, unique per space),
    `total_income`, `total_expense`, `total_allocated`, `closing_balance`,
    `partner1_contribution`, `partner2_contribution`, `generated_at`.
2. Security
- RLS enabled on all 6 tables; every policy scoped `TO authenticated` and gated on
  membership of the requesting user in the row's space (helper `is_space_member`).
- Profiles: users read/update only their own profile row; INSERT allowed so sign-up can create it.
- Grants: SELECT/INSERT/UPDATE/DELETE on transactions, savings_categories, savings_allocations,
  monthly_reports to `authenticated`; profiles restricted to own row via policies.
- Helper function `is_space_member` is SECURITY DEFINER, locked search_path, EXECUTE revoked
  from public/anon and granted to authenticated only.
3. Notes
- `user_id` owner columns default to `auth.uid()` where used, so inserts omitting them succeed.
- No top-level transaction control; idempotent via IF NOT EXISTS / DROP POLICY IF EXISTS.
*/

CREATE TABLE IF NOT EXISTS spaces (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  invite_code text NOT NULL UNIQUE,
  partner1_name text NOT NULL DEFAULT 'Pasangan 1',
  partner2_name text NOT NULL DEFAULT 'Pasangan 2',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text NOT NULL DEFAULT '',
  space_id uuid REFERENCES spaces(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS savings_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  space_id uuid NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
  name text NOT NULL,
  icon text NOT NULL DEFAULT 'piggy-bank',
  color text NOT NULL DEFAULT '#7C9A83',
  target_amount numeric NOT NULL DEFAULT 0 CHECK (target_amount >= 0),
  target_date date,
  description text NOT NULL DEFAULT '',
  archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  space_id uuid NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('income', 'expense', 'allocation')),
  title text NOT NULL,
  amount numeric NOT NULL CHECK (amount <> 0),
  category text NOT NULL DEFAULT 'Lainnya',
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  owner_name text NOT NULL DEFAULT '',
  savings_category_id uuid REFERENCES savings_categories(id) ON DELETE SET NULL,
  transaction_date date NOT NULL DEFAULT CURRENT_DATE,
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS savings_allocations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  savings_category_id uuid NOT NULL REFERENCES savings_categories(id) ON DELETE CASCADE,
  space_id uuid NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  owner_name text NOT NULL DEFAULT '',
  amount numeric NOT NULL CHECK (amount > 0),
  allocated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS monthly_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  space_id uuid NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
  period date NOT NULL,
  total_income numeric NOT NULL DEFAULT 0,
  total_expense numeric NOT NULL DEFAULT 0,
  total_allocated numeric NOT NULL DEFAULT 0,
  closing_balance numeric NOT NULL DEFAULT 0,
  partner1_contribution numeric NOT NULL DEFAULT 0,
  partner2_contribution numeric NOT NULL DEFAULT 0,
  generated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (space_id, period)
);

CREATE INDEX IF NOT EXISTS idx_transactions_space_date ON transactions (space_id, transaction_date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_space_type ON transactions (space_id, type);
CREATE INDEX IF NOT EXISTS idx_savings_categories_space ON savings_categories (space_id);
CREATE INDEX IF NOT EXISTS idx_savings_allocations_cat ON savings_allocations (savings_category_id);
CREATE INDEX IF NOT EXISTS idx_savings_allocations_space ON savings_allocations (space_id);
CREATE INDEX IF NOT EXISTS idx_monthly_reports_space_period ON monthly_reports (space_id, period DESC);

-- Helper: is the current user a member of the given space?
CREATE OR REPLACE FUNCTION is_space_member(p_space_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
      AND profiles.space_id = p_space_id
  );
$$;

REVOKE EXECUTE ON FUNCTION is_space_member(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION is_space_member(uuid) TO authenticated;

-- RLS
ALTER TABLE spaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE savings_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE savings_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE monthly_reports ENABLE ROW LEVEL SECURITY;

-- Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON transactions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON savings_categories TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON savings_allocations TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON monthly_reports TO authenticated;
GRANT SELECT, INSERT ON spaces TO authenticated;
GRANT UPDATE ON spaces TO authenticated;

-- Spaces: readable/writable only by members
DROP POLICY IF EXISTS "Members can view their space" ON spaces;
CREATE POLICY "Members can view their space"
ON spaces FOR SELECT
TO authenticated
USING (is_space_member(id));

DROP POLICY IF EXISTS "Creators can create a space" ON spaces;
CREATE POLICY "Creators can create a space"
ON spaces FOR INSERT
TO authenticated
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Members can update their space" ON spaces;
CREATE POLICY "Members can update their space"
ON spaces FOR UPDATE
TO authenticated
USING (is_space_member(id))
WITH CHECK (is_space_member(id));

-- Profiles: users manage only their own profile
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile"
ON profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
CREATE POLICY "Users can insert own profile"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Transactions: gated on space membership
DROP POLICY IF EXISTS "Members can view transactions" ON transactions;
CREATE POLICY "Members can view transactions"
ON transactions FOR SELECT
TO authenticated
USING (is_space_member(space_id));

DROP POLICY IF EXISTS "Members can insert transactions" ON transactions;
CREATE POLICY "Members can insert transactions"
ON transactions FOR INSERT
TO authenticated
WITH CHECK (is_space_member(space_id));

DROP POLICY IF EXISTS "Members can update transactions" ON transactions;
CREATE POLICY "Members can update transactions"
ON transactions FOR UPDATE
TO authenticated
USING (is_space_member(space_id))
WITH CHECK (is_space_member(space_id));

DROP POLICY IF EXISTS "Members can delete transactions" ON transactions;
CREATE POLICY "Members can delete transactions"
ON transactions FOR DELETE
TO authenticated
USING (is_space_member(space_id));

-- Savings categories: gated on space membership
DROP POLICY IF EXISTS "Members can view savings categories" ON savings_categories;
CREATE POLICY "Members can view savings categories"
ON savings_categories FOR SELECT
TO authenticated
USING (is_space_member(space_id));

DROP POLICY IF EXISTS "Members can insert savings categories" ON savings_categories;
CREATE POLICY "Members can insert savings categories"
ON savings_categories FOR INSERT
TO authenticated
WITH CHECK (is_space_member(space_id));

DROP POLICY IF EXISTS "Members can update savings categories" ON savings_categories;
CREATE POLICY "Members can update savings categories"
ON savings_categories FOR UPDATE
TO authenticated
USING (is_space_member(space_id))
WITH CHECK (is_space_member(space_id));

DROP POLICY IF EXISTS "Members can delete savings categories" ON savings_categories;
CREATE POLICY "Members can delete savings categories"
ON savings_categories FOR DELETE
TO authenticated
USING (is_space_member(space_id));

-- Savings allocations: gated on space membership
DROP POLICY IF EXISTS "Members can view savings allocations" ON savings_allocations;
CREATE POLICY "Members can view savings allocations"
ON savings_allocations FOR SELECT
TO authenticated
USING (is_space_member(space_id));

DROP POLICY IF EXISTS "Members can insert savings allocations" ON savings_allocations;
CREATE POLICY "Members can insert savings allocations"
ON savings_allocations FOR INSERT
TO authenticated
WITH CHECK (is_space_member(space_id));

DROP POLICY IF EXISTS "Members can delete savings allocations" ON savings_allocations;
CREATE POLICY "Members can delete savings allocations"
ON savings_allocations FOR DELETE
TO authenticated
USING (is_space_member(space_id));

-- Monthly reports: gated on space membership
DROP POLICY IF EXISTS "Members can view monthly reports" ON monthly_reports;
CREATE POLICY "Members can view monthly reports"
ON monthly_reports FOR SELECT
TO authenticated
USING (is_space_member(space_id));

DROP POLICY IF EXISTS "Members can insert monthly reports" ON monthly_reports;
CREATE POLICY "Members can insert monthly reports"
ON monthly_reports FOR INSERT
TO authenticated
WITH CHECK (is_space_member(space_id));

DROP POLICY IF EXISTS "Members can update monthly reports" ON monthly_reports;
CREATE POLICY "Members can update monthly reports"
ON monthly_reports FOR UPDATE
TO authenticated
USING (is_space_member(space_id))
WITH CHECK (is_space_member(space_id));