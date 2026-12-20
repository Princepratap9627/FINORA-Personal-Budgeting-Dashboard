# FINORA — Personal Budgeting & Reconciliation Dashboard

🌐 **Live Demo:** [finora-personal-budgeting-dashboard.vercel.app](https://finora-personal-budgeting-dashboard.vercel.app/) *(includes instant **1-Click Live Demo** without sign-up)*

A multi-user personal finance and reconciliation web application built for daily use in **INR (₹)**, powered by **React 19, Vite, Tailwind CSS 4, Recharts, Tesseract.js, and Supabase (Auth + PostgreSQL with Row Level Security)**.

![FINORA Live Dashboard](docs/finora-dashboard.png)

---

## ✨ Features

- **🔐 Multi-User Auth & Security**: Email/password signup, login, email verification, password reset, and per-user data isolation using Supabase PostgreSQL **Row Level Security (RLS)** + account deletion edge function.
- **📊 Overview & Analytics**: Interactive Recharts visualizations for monthly spending trends, category breakdowns, budget vs. actual tracking, and a safe-to-spend indicator.
- **💸 Transactions & Rule-Based Engine**: Automatic merchant keyword categorization, duplicate flagging, month-by-month filtering (`MonthSelector`), and CSV/JSON export.
- **📸 Receipt OCR & Expense Splitting**: Browser-based OCR via **Tesseract.js** to extract merchant, date, and amount from receipt screenshots, plus shared payment splitting.
- **🎯 Budgets, Goals & Recurring**: Monthly category budget progress bars, savings goals tracking, and recurring expense management.
- **🤝 Udhaar Tracker**: Dedicated ledger to track money lent and borrowed.
- **🧾 Reconciliation**: Match and verify recorded expenses against statements.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS 4 |
| **Charts** | Recharts |
| **OCR** | Tesseract.js (client-side) |
| **Backend & Auth** | Supabase Auth, PostgreSQL (RLS), Supabase Edge Functions |

---

## 📁 Project Structure

```text
pbr-dashboard/
├── public/                 # Favicon, icons, PWA manifest
├── src/
│   ├── components/         # AppShell, LoginScreen, Modals, Tables, Charts
│   ├── data/               # Optional INR demo dataset
│   ├── lib/                # Supabase client, DB helpers, rulesEngine, money utils
│   └── pages/              # Overview, Transactions, Budgets, Analytics, Goals, Udhaar, Recurring, Reconciliation, Settings
└── supabase/
    ├── schema.sql          # Tables, RLS policies, signup trigger
    └── functions/          # delete-account Edge Function
```

---

## 🚀 Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables** — create `.env.local` in the project root:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

3. **Initialize database** — run `supabase/schema.sql` in your Supabase SQL Editor to create all tables, RLS policies, and the signup trigger.

4. **Start the dev server**
   ```bash
   npm run dev
   ```

---

## ☁️ Deploy (Vercel + Supabase)

- **Supabase**: Run `supabase/schema.sql` and set **Authentication → URL Configuration → Site URL** to your Vercel deployment URL.
- **Vercel**: Import the repository, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in **Project Settings → Environment Variables**, and deploy.

---

## 📌 Real vs. Optional Demo Data

- **Real**: Supabase Auth, per-user PostgreSQL storage with RLS, month selector, budgets, analytics, goals, udhaar tracker, receipt OCR (`Tesseract.js`), shared payment splitting, CSV/JSON export, and account deletion.
- **Optional Demo**: Click **"Try Live Demo (No Sign-Up)"** on the welcome screen to explore populated INR transactions, budgets, charts, and Udhaar entries instantly without creating an account.

---

## 👥 Team

- **Prince Pratap Singh** ([@Princepratap9627](https://github.com/Princepratap9627)) — **Lead Developer** (Architecture, Core UI, Supabase Auth/RLS & OCR)
- **Pratham Singh** ([@prathamsingh16](https://github.com/prathamsingh16)) — Team Member
- **Narayan Pandey** ([@pandeynarayan2121-hue](https://github.com/pandeynarayan2121-hue)) — Team Member
- **Parv Khandelwal** ([@rvkhandelwal065-arch](https://github.com/rvkhandelwal065-arch)) — Team Member
- **Pavan Faujder** ([@Foujdar272](https://github.com/Foujdar272)) — Team Member
