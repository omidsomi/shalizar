/*
# شالیزار — Core schema (owners, periods, expenses, payments, settings)

1. Plain-English
   This app manages shared costs of a 17,000 m² rice paddy fed by one shared
   electric well. Land is split among several owners ("خریدار/شخص"), each with
   a plot size in m². Each "period" (دوره, e.g. a season or month) accumulates
   costs (electricity bill, repairs, maintenance). Every owner's share of each
   expense = expense amount × (owner's plot ÷ total registered plots). Owners
   pay money toward their share; the app tracks who paid what, when, for what,
   and shows each person's remaining balance per period — not just a global
   total. It also stores SMS reminder text per owner for unpaid balances.

2. New Tables
   - `owners`: the people sharing the land.
     - `id` uuid PK
     - `full_name` text NOT NULL — person's name
     - `phone` text — mobile number for SMS reminders
     - `plot_area` numeric NOT NULL DEFAULT 0 — their share of land in m²
     - `notes` text
     - `created_at` timestamptz
   - `periods`: billing periods (دوره).
     - `id` uuid PK
     - `title` text NOT NULL — e.g. "بهار ۱۴۰۴"
     - `start_date` date, `end_date` date
     - `is_closed` boolean default false — closed periods are read-only
     - `notes` text
     - `created_at` timestamptz
   - `expenses`: costs incurred in a period.
     - `id` uuid PK
     - `period_id` uuid NOT NULL REFERENCES periods ON DELETE CASCADE
     - `title` text NOT NULL — e.g. "قبض برق خرداد"
     - `category` text NOT NULL DEFAULT 'برق' — 'برق' | 'تعمیر و نگهداری' | 'سایر'
     - `amount` numeric NOT NULL — total cost in tomans
     - `expense_date` date NOT NULL
     - `notes` text
     - `created_at` timestamptz
   - `payments`: money an owner paid.
     - `id` uuid PK
     - `period_id` uuid NOT NULL REFERENCES periods ON DELETE CASCADE
     - `owner_id` uuid NOT NULL REFERENCES owners ON DELETE CASCADE
     - `amount` numeric NOT NULL
     - `paid_at` date NOT NULL — the payment date
     - `description` text — بابت چه چیزی
     - `created_at` timestamptz
   - `settings`: single-row key/value app settings.
     - `key` text PK
     - `value` jsonb NOT NULL

3. Security
   - RLS enabled on all four tables + settings.
   - This app has a simple app-level password (not Supabase accounts), so the
     Data API client runs as `anon`. All policies are `TO anon, authenticated`
     with `USING/WITH CHECK (true)` because the data is intentionally shared
     among the small group of owners managing it; the app-level password gates
     the UI, and the anon key is the only key in the client.
   - Grants: SELECT/INSERT/UPDATE/DELETE to anon, authenticated on all tables.
4. Notes
   - Total land area is DERIVED: SUM(plot_area) of owners. The user asked
     whether entering each person's plot area individually (without the total)
     causes problems — it does not: shares are always computed as
     person_area / SUM(all areas), so the total is never typed in, it is
     calculated automatically.
*/
CREATE TABLE IF NOT EXISTS owners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  phone text,
  plot_area numeric NOT NULL DEFAULT 0 CHECK (plot_area >= 0),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS periods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  start_date date,
  end_date date,
  is_closed boolean NOT NULL DEFAULT false,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id uuid NOT NULL REFERENCES periods(id) ON DELETE CASCADE,
  title text NOT NULL,
  category text NOT NULL DEFAULT 'برق',
  amount numeric NOT NULL CHECK (amount >= 0),
  expense_date date NOT NULL DEFAULT CURRENT_DATE,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id uuid NOT NULL REFERENCES periods(id) ON DELETE CASCADE,
  owner_id uuid NOT NULL REFERENCES owners(id) ON DELETE CASCADE,
  amount numeric NOT NULL CHECK (amount >= 0),
  paid_at date NOT NULL DEFAULT CURRENT_DATE,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_expenses_period ON expenses(period_id);
CREATE INDEX IF NOT EXISTS idx_payments_period ON payments(period_id);
CREATE INDEX IF NOT EXISTS idx_payments_owner ON payments(owner_id);

ALTER TABLE owners ENABLE ROW LEVEL SECURITY;
ALTER TABLE periods ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON owners, periods, expenses, payments, settings TO anon, authenticated;

DROP POLICY IF EXISTS "owners_select" ON owners;
CREATE POLICY "owners_select" ON owners FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "owners_insert" ON owners;
CREATE POLICY "owners_insert" ON owners FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "owners_update" ON owners;
CREATE POLICY "owners_update" ON owners FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "owners_delete" ON owners;
CREATE POLICY "owners_delete" ON owners FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "periods_select" ON periods;
CREATE POLICY "periods_select" ON periods FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "periods_insert" ON periods;
CREATE POLICY "periods_insert" ON periods FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "periods_update" ON periods;
CREATE POLICY "periods_update" ON periods FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "periods_delete" ON periods;
CREATE POLICY "periods_delete" ON periods FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "expenses_select" ON expenses;
CREATE POLICY "expenses_select" ON expenses FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "expenses_insert" ON expenses;
CREATE POLICY "expenses_insert" ON expenses FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "expenses_update" ON expenses;
CREATE POLICY "expenses_update" ON expenses FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "expenses_delete" ON expenses;
CREATE POLICY "expenses_delete" ON expenses FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "payments_select" ON payments;
CREATE POLICY "payments_select" ON payments FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "payments_insert" ON payments;
CREATE POLICY "payments_insert" ON payments FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "payments_update" ON payments;
CREATE POLICY "payments_update" ON payments FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "payments_delete" ON payments;
CREATE POLICY "payments_delete" ON payments FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "settings_select" ON settings;
CREATE POLICY "settings_select" ON settings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "settings_insert" ON settings;
CREATE POLICY "settings_insert" ON settings FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "settings_update" ON settings;
CREATE POLICY "settings_update" ON settings FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "settings_delete" ON settings;
CREATE POLICY "settings_delete" ON settings FOR DELETE TO anon, authenticated USING (true);