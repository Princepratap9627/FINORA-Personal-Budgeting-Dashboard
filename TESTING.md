# FINORA — Privacy & RLS Verification

## Row Level Security (RLS) Design

Every table in `supabase/schema.sql` (`profiles`, `transactions`, `budgets`, `category_budgets`, `goals`, `recurring`, `people_ledger`) has:
- `user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE`
- `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`
- Policies for `SELECT`, `INSERT`, `UPDATE`, `DELETE` restricted to `user_id = auth.uid()`.

## Manual Two-Account Isolation Test

1. Sign up **User A** (`usera@example.com`) and add a transaction + udhaar entry.
2. Sign out and sign up **User B** (`userb@example.com`).
3. Verify User B sees an empty workspace (cannot read User A's transactions, budgets, goals, or udhaar).
4. Verify direct Supabase REST queries authenticated as User B return `[]` for User A's rows.

## Secret Scan

- Confirmed `service_role` key is not used anywhere in `src/` or `dist/`.
- Confirmed `.env.local` is gitignored.
