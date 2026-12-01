import { useState } from 'react'
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import BudgetProgress from '../components/BudgetProgress.jsx'
import TransactionItem from '../components/TransactionItem.jsx'
import Button from '../components/Button.jsx'
import MonthSelector from '../components/MonthSelector.jsx'
import {
  daysLeftInMonth,
  filterByMonth,
  formatINR,
  getCategorySpend,
  getDailySpend,
  getTotals,
  greetingForHour,
} from '../lib/money.js'

const PERIODS = [
  { id: '7D', days: 7 },
  { id: '1M', days: 30 },
  { id: '3M', days: 90 },
]

export default function Overview({
  transactions,
  budgets,
  monthKey,
  onMonthChange,
  onOpenAdd,
  onViewTransactions,
}) {
  const [period, setPeriod] = useState('1M')
  const monthTransactions = filterByMonth(transactions, monthKey)
  const totals = getTotals(monthTransactions)
  const spent = totals.expenses
  const remaining = budgets.monthlyTotal - spent
  const daysLeft = daysLeftInMonth()
  const safeToSpend = Math.max(0, Math.round(remaining / daysLeft))
  const chartDays = PERIODS.find((item) => item.id === period).days
  const chartData = getDailySpend(monthTransactions, chartDays)
  const categorySpend = getCategorySpend(monthTransactions)
  const recent = [...monthTransactions]
    .filter(
      (item) =>
        item.type === 'expense' &&
        item.status !== 'possible-duplicate' &&
        item.status !== 'duplicate',
    )
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)
  const categoryTotal = Object.values(categorySpend).reduce((sum, value) => sum + value, 0) || 1

  const reviewItems = transactions.filter(
    (item) => item.status === 'needs-review' || item.status === 'possible-duplicate',
  )

  const categories = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Education', 'Health', 'Other']

  return (
    <div className="space-y-8">
      {/* Header Greeting & Cutoff Badge */}
      <section className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">{greetingForHour()}</p>
          <h2 className="mt-0.5 text-xl sm:text-2xl font-bold tracking-tight text-ink">
            Here’s your money overview.
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <MonthSelector monthKey={monthKey} onChange={onMonthChange} />
        </div>
      </section>

      {/* Main Financial Hero - Total Balance */}
      <section className="relative overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-surface via-surface to-accent/[0.04] p-6 sm:p-8 shadow-2xl">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-accent/10 blur-3xl" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
              <p className="text-xs font-semibold uppercase tracking-widest text-muted">Total Available Balance</p>
            </div>
            <p className="text-4xl sm:text-5xl font-extrabold tracking-tight tabular text-ink">
              {formatINR(totals.balance)}
            </p>
            <p className="mt-2 text-xs text-faint">
              Based on your current transactions.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 lg:col-span-5 border-t border-line/60 pt-5 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0">
            <div className="rounded-xl bg-surface-2/40 p-3 space-y-1 border border-line/40">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Income</p>
              <p className="text-base font-bold tabular text-income">{formatINR(totals.income)}</p>
            </div>
            <div className="rounded-xl bg-surface-2/40 p-3 space-y-1 border border-line/40">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Expenses</p>
              <p className="text-base font-bold tabular text-expense">{formatINR(totals.expenses)}</p>
            </div>
            <div className="rounded-xl bg-surface-2/40 p-3 space-y-1 border border-line/40">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Savings</p>
              <p className="text-base font-bold tabular text-ink">{formatINR(totals.savings)}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Safe to Spend & Budget Status */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="finora-card finora-card-hover p-6">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Safe to Spend</p>
            <span className="rounded-full border border-accent/20 bg-accent-dim px-2.5 py-0.5 text-[10px] font-semibold text-accent">
              {daysLeft}d left
            </span>
          </div>
          <p className="mt-2 text-3xl font-extrabold tracking-tight tabular text-ink">
            {formatINR(safeToSpend)} <span className="text-sm font-normal text-muted">/ day</span>
          </p>
          <p className="mt-2 text-xs text-faint leading-relaxed">
            Available after planned expenses (Remaining budget {formatINR(remaining)} ÷ {daysLeft} days left in month).
          </p>
        </div>

        <div className="finora-card finora-card-hover p-6">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Monthly Budget Status</p>
              <p className="mt-0.5 text-xs text-faint">Limit: {formatINR(budgets.monthlyTotal)}</p>
            </div>
          </div>
          <div className="mb-3 grid grid-cols-3 gap-2 text-xs">
            <div>
              <span className="text-muted">Spent:</span>{' '}
              <strong className="font-bold tabular text-ink">{formatINR(spent)}</strong>
            </div>
            <div>
              <span className="text-muted">Left:</span>{' '}
              <strong className="font-bold tabular text-ink">{formatINR(remaining)}</strong>
            </div>
            <div>
              <span className="text-muted">Usage:</span>{' '}
              <strong className="font-bold tabular text-ink">
                {budgets.monthlyTotal > 0 ? ((spent / budgets.monthlyTotal) * 100).toFixed(1) : '0.0'}%
              </strong>
            </div>
          </div>
          <BudgetProgress spent={spent} limit={budgets.monthlyTotal} />
        </div>
      </section>

      {/* Spending Trend Chart */}
      <section className="rounded-2xl border border-line bg-surface p-6">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-bold tracking-tight text-ink">Spending Trend</h3>
            <p className="text-xs text-faint">Daily expenses across current filter period</p>
          </div>
          <div className="flex rounded-xl border border-line bg-surface-2/60 p-1 self-start sm:self-auto">
            {PERIODS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setPeriod(item.id)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                  period === item.id ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'
                }`}
              >
                {item.id}
              </button>
            ))}
          </div>
        </div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="label"
                tick={{ fill: 'var(--faint)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                minTickGap={28}
              />
              <YAxis hide />
              <Tooltip
                contentStyle={{
                  background: 'var(--surface)',
                  border: '1px solid var(--line)',
                  borderRadius: '12px',
                  color: 'var(--ink)',
                  fontSize: '12px',
                  fontWeight: '600',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
                }}
                formatter={(value) => [formatINR(value), 'Spent']}
              />
              <Area
                type="monotone"
                dataKey="amount"
                stroke="var(--accent)"
                strokeWidth={2}
                fill="url(#spendFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Category Breakdown & Smart Insights */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-6">
          <h3 className="text-sm font-bold tracking-tight text-ink">Category Spending</h3>
          <div className="mt-4 space-y-3.5">
            {categories.map((category) => {
              const amount = categorySpend[category] || 0
              const percent = Math.round((amount / categoryTotal) * 100)
              return (
                <div key={category}>
                  <div className="mb-1 flex items-baseline justify-between text-xs">
                    <span className="font-medium text-ink">{category}</span>
                    <span className="tabular text-muted font-semibold">
                      {formatINR(amount)} · {percent}%
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                    <div
                      className="h-full rounded-full bg-accent/80 transition-all duration-300"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="space-y-6">
          {/* Smart Insights Card */}
          <div className="rounded-2xl border border-line bg-surface p-6">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-accent" />
              <h3 className="text-sm font-bold tracking-tight text-ink">Smart Insights</h3>
            </div>
            <ul className="mt-3 space-y-2.5 text-xs text-muted">
              <li className="flex items-start gap-2">
                <span className="text-accent font-bold">•</span>
                <span>
                  Food is your largest expense category ({formatINR(categorySpend['Food'] || 0)} spent this month).
                </span>
              </li>
              {reviewItems.length ? (
                <li className="flex items-start gap-2">
                  <span className="text-warning font-bold">•</span>
                  <span>
                    You have <strong className="text-ink font-semibold">{reviewItems.length} items</strong> needing category confirmation or duplicate check in Reconciliation.
                  </span>
                </li>
              ) : null}
              <li className="flex items-start gap-2">
                <span className="text-accent font-bold">•</span>
                <span>
                  Upcoming recurring bill: Rent ({formatINR(10000)}) due on 30 Sep 2026.
                </span>
              </li>
            </ul>
          </div>

          {/* Recent Transactions List */}
          <div className="rounded-2xl border border-line bg-surface p-6">
            <div className="flex items-center justify-between gap-3 mb-2">
              <h3 className="text-sm font-bold tracking-tight text-ink">Recent Transactions</h3>
              <Button variant="ghost" className="px-2 py-1 text-xs" onClick={onViewTransactions}>
                View all
              </Button>
            </div>
            <div>
              {recent.map((item) => (
                <TransactionItem key={item.id} transaction={item} />
              ))}
            </div>
            <Button className="mt-4 w-full" onClick={onOpenAdd}>
              Add transaction
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
