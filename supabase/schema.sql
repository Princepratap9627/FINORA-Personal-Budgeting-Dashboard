-- FINORA Supabase Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  phone TEXT,
  welcomed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 1b. CUSTOM CATEGORIES
CREATE TABLE IF NOT EXISTS public.custom_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, name)
);

-- 2. TRANSACTIONS
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  merchant TEXT NOT NULL,
  amount NUMERIC NOT NULL DEFAULT 0,
  type TEXT NOT NULL DEFAULT 'expense' CHECK (type IN ('expense', 'income')),
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  category TEXT NOT NULL DEFAULT 'Other',
  payment_method TEXT NOT NULL DEFAULT 'UPI',
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'needs-review', 'possible-duplicate', 'duplicate')),
  source TEXT DEFAULT 'manual',
  note TEXT DEFAULT '',
  related_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. BUDGETS (Monthly total budget)
CREATE TABLE IF NOT EXISTS public.budgets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  monthly_total NUMERIC NOT NULL DEFAULT 30000,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- 4. CATEGORY BUDGETS
CREATE TABLE IF NOT EXISTS public.category_budgets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  limit_amount NUMERIC NOT NULL DEFAULT 0,
  UNIQUE(user_id, category)
);

-- 5. GOALS
CREATE TABLE IF NOT EXISTS public.goals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  saved NUMERIC NOT NULL DEFAULT 0,
  target NUMERIC NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. RECURRING
CREATE TABLE IF NOT EXISTS public.recurring (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  merchant TEXT NOT NULL,
  amount NUMERIC,
  category TEXT NOT NULL DEFAULT 'Bills',
  payment_method TEXT NOT NULL DEFAULT 'UPI',
  frequency TEXT NOT NULL DEFAULT 'Monthly',
  next_date DATE NOT NULL,
  variable BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. PEOPLE LEDGER (Udhaar Tracker)
CREATE TABLE IF NOT EXISTS public.people_ledger (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  person_name TEXT NOT NULL,
  amount NUMERIC NOT NULL DEFAULT 0,
  direction TEXT NOT NULL CHECK (direction IN ('lent', 'borrowed')),
  note TEXT DEFAULT '',
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  settled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- ROW LEVEL SECURITY (RLS)
-- ==========================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.category_budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recurring ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.people_ledger ENABLE ROW LEVEL SECURITY;

-- Policies for profiles
CREATE POLICY "Users can select own profiles" ON public.profiles FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can insert own profiles" ON public.profiles FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own profiles" ON public.profiles FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Users can delete own profiles" ON public.profiles FOR DELETE USING (user_id = auth.uid());

-- Policies for custom_categories
CREATE POLICY "Users can select own custom_categories" ON public.custom_categories FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can insert own custom_categories" ON public.custom_categories FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own custom_categories" ON public.custom_categories FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Users can delete own custom_categories" ON public.custom_categories FOR DELETE USING (user_id = auth.uid());

-- Policies for transactions
CREATE POLICY "Users can select own transactions" ON public.transactions FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can insert own transactions" ON public.transactions FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own transactions" ON public.transactions FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Users can delete own transactions" ON public.transactions FOR DELETE USING (user_id = auth.uid());

-- Policies for budgets
CREATE POLICY "Users can select own budgets" ON public.budgets FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can insert own budgets" ON public.budgets FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own budgets" ON public.budgets FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Users can delete own budgets" ON public.budgets FOR DELETE USING (user_id = auth.uid());

-- Policies for category_budgets
CREATE POLICY "Users can select own category_budgets" ON public.category_budgets FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can insert own category_budgets" ON public.category_budgets FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own category_budgets" ON public.category_budgets FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Users can delete own category_budgets" ON public.category_budgets FOR DELETE USING (user_id = auth.uid());

-- Policies for goals
CREATE POLICY "Users can select own goals" ON public.goals FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can insert own goals" ON public.goals FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own goals" ON public.goals FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Users can delete own goals" ON public.goals FOR DELETE USING (user_id = auth.uid());

-- Policies for recurring
CREATE POLICY "Users can select own recurring" ON public.recurring FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can insert own recurring" ON public.recurring FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own recurring" ON public.recurring FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Users can delete own recurring" ON public.recurring FOR DELETE USING (user_id = auth.uid());

-- Policies for people_ledger
CREATE POLICY "Users can select own people_ledger" ON public.people_ledger FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can insert own people_ledger" ON public.people_ledger FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own people_ledger" ON public.people_ledger FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Users can delete own people_ledger" ON public.people_ledger FOR DELETE USING (user_id = auth.uid());

-- Trigger to auto-create empty profile on signup (no preset budgets or demo data)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, user_id, full_name, email, welcomed)
  VALUES (
    NEW.id,
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.email,
    FALSE
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
