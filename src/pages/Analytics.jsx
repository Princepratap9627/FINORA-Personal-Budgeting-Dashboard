import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import MonthSelector from '../components/MonthSelector.jsx'
import { filterByMonth, formatINR, formatMonthLabel, getCategorySpend, getTotals, shiftMonthKey } from '../lib/money.js'

export default function Analytics({ transactions, monthKey, onMonthChange }) {
  const monthTransactions = filterByMonth(transactions, monthKey)
  const totals = getTotals(monthTransactions)
  const spend = getCategorySpend(monthTransactions)
  const categories = Object.entries(spend)
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount)
  const largest = categories[0]

  const m2 = shiftMonthKey(monthKey, -2)
  const m1 = shiftMonthKey(monthKey, -1)
  const m2Totals = getTotals(filterByMonth(transactions, m2))
  const m1Totals = getTotals(filterByMonth(transactions, m1))
  const higher = totals.expenses > m1Totals.expenses

  const monthly = [
    { name: formatMonthLabel(m2), expenses: m2Totals.expenses, income: m2Totals.income },
    { name: formatMonthLabel(m1), expenses: m1Totals.expenses, income: m1Totals.income },
    { name: formatMonthLabel(monthKey), expenses: totals.expenses, income: totals.income },
  ]

  return (
    <div className="space-y-8">
      <div className="flex justify-end">
        <MonthSelector monthKey={monthKey} onChange={onMonthChange} />
      </div>
      {/* Automated Insights Banner */}
      <section className="rounded-2xl border border-line bg-surface p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">Financial Insights</p>
        <ul className="mt-3 space-y-2 text-xs text-muted leading-relaxed">
          {largest ? (
            <li className="flex items-start gap-2">
              <span className="text-accent font-bold">•</span>
              <span>
                <strong className="text-ink font-semibold">{largest.name}</strong> is your largest spending category ({formatINR(largest.amount)}).
              </span>
            </li>
          ) : (
            <li>Add expenses to see category insights.</li>
          )}
          <li className="flex items-start gap-2">
            <span className="text-accent font-bold">•</span>
            <span>
              {higher
                ? 'Your September spending is slightly higher than August.'
                : 'Your September spending is lower than August.'}{' '}
              Prior months are historical demo records.
            </span>
          </li>
        </ul>
      </section>

      {/* Monthly Spending Trend Area Chart */}
      <section className="rounded-2xl border border-line bg-surface p-6">
        <h3 className="text-sm font-bold tracking-tight text-ink">Monthly Spending Trend</h3>
        <p className="mt-0.5 text-xs text-faint">Multi-month expense trajectory</p>
        <div className="mt-4 h-60">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthly} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="analyticsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" opacity={0.4} vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: 'var(--muted)', fontSize: 12, fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: 'var(--faint)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(val) => `₹${val / 1000}k`}
                width={45}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={{ color: 'var(--muted)', marginBottom: '4px', fontSize: '11px' }}
                formatter={(value) => [formatINR(value), 'Monthly Expenses']}
                labelFormatter={(label) => `${label} 2026`}
              />
              <Area
                type="monotone"
                dataKey="expenses"
                stroke="var(--accent)"
                fill="url(#analyticsFill)"
                strokeWidth={2.5}
                activeDot={{ r: 6, fill: 'var(--accent)', stroke: 'var(--surface)', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Category Breakdown & Income vs Expense */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-6">
          <h3 className="text-sm font-bold tracking-tight text-ink">Category Breakdown</h3>
          <div className="mt-4 space-y-3">
            {categories.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-xs py-1 border-b border-line/40 last:border-0">
                <span className="font-semibold text-ink">{item.name}</span>
                <span className="tabular font-bold text-muted">{formatINR(item.amount)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-6">
          <h3 className="text-sm font-bold tracking-tight text-ink">Income vs Expenses</h3>
          <p className="mt-0.5 text-xs text-faint">Comparative bar breakdown</p>
          <div className="mt-4 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly} barGap={6}>
                <XAxis dataKey="name" tick={{ fill: 'var(--faint)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip contentStyle={tooltipStyle} formatter={(value) => formatINR(value)} />
                <Bar dataKey="income" fill="var(--income)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expenses" fill="var(--expense)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Historical Comparison Table */}
      <section className="rounded-2xl border border-line bg-surface p-6">
        <h3 className="text-sm font-bold tracking-tight text-ink">Historical Comparison</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-xs">
            <thead className="text-[11px] uppercase tracking-wider text-faint border-b border-line/60">
              <tr>
                <th className="py-2.5 font-semibold">Month</th>
                <th className="py-2.5 font-semibold">Income</th>
                <th className="py-2.5 font-semibold">Expenses</th>
                <th className="py-2.5 font-semibold">Net Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/40">
              {monthly.map((item) => (
                <tr key={item.name} className="transition-colors hover:bg-surface-2/40">
                  <td className="py-3 font-bold text-ink">{item.name} 2026</td>
                  <td className="py-3 tabular font-bold text-income">{formatINR(item.income)}</td>
                  <td className="py-3 tabular font-bold text-expense">{formatINR(item.expenses)}</td>
                  <td className="py-3 tabular font-bold text-ink">{formatINR(item.income - item.expenses)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

const tooltipStyle = {
  background: 'var(--surface)',
  border: '1px solid var(--line)',
  borderRadius: '12px',
  color: 'var(--ink)',
  fontSize: '12px',
  fontWeight: '600',
  boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
}
