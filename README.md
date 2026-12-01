# FINORA — Personal Budgeting & Reconciliation Dashboard

A multi-user personal finance app for daily use in India (INR), built with React 19, Vite, Tailwind CSS 4, Recharts, Tesseract.js, and Supabase (Auth + PostgreSQL with Row Level Security).

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` in the project root:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
3. Run `supabase/schema.sql` in your Supabase SQL Editor to create all tables, RLS policies, and the signup trigger.
4. Start the development server:
   ```bash
   npm run dev
   ```

## Deploy (Vercel + Supabase)

- **Supabase**: Run `supabase/schema.sql`, then set **Authentication → URL Configuration → Site URL** to your Vercel deployment URL.
- **Vercel**: Import the repo, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in **Project Settings → Environment Variables**, and deploy.

## What is Real vs Placeholder

- **Real**: Supabase Auth (email/password signup, login, email verification, password reset), per-user PostgreSQL storage with RLS, month selector, budgets, analytics, goals, udhaar tracker, screenshot OCR (Tesseract.js), shared payment splitting, CSV/JSON export, and account data deletion.
- **Optional Demo**: "Load demo data" in Settings/Transactions populates sample INR transactions for testing.
