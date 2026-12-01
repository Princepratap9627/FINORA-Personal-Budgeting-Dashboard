import { useState } from 'react'
import Button from '../components/Button.jsx'
import BudgetProgress from '../components/BudgetProgress.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import Modal from '../components/Modal.jsx'
import MonthSelector from '../components/MonthSelector.jsx'
import { filterByMonth, formatINR, getBudgetStatus, getCategorySpend, getTotals } from '../lib/money.js'

export default function Budgets({ transactions, budgets, monthKey, onMonthChange, onSaveBudgets }) {
  const [open, setOpen] = useState(false)
  const [draftTotal, setDraftTotal] = useState(budgets.monthlyTotal)
  const [draftCategories, setDraftCategories] = useState(budgets.categories)
  const monthTransactions = filterByMonth(transactions, monthKey)
  const totals = getTotals(monthTransactions)
  const remaining = budgets.monthlyTotal - totals.expenses
  const spend = getCategorySpend(monthTransactions)
  const overallStatus = getBudgetStatus(totals.expenses, budgets.monthlyTotal)

  function save() {
    onSaveBudgets({
      monthlyTotal: Number(draftTotal) || 0,
      categories: draftCategories.map((item) => ({
        ...item,
        limit: Number(item.limit) || 0,
      })),
    })
    setOpen(false)
  }

  return (
    <div className="space-y-8">
      {/* Monthly Budget Summary Hero */}
      <section className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Total Monthly Budget</p>
            <p className="mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight tabular text-ink">
              {formatINR(budgets.monthlyTotal)}
            </p>
            <div className="mt-3 flex items-center gap-2.5">
              <StatusBadge status={overallStatus} />
              {overallStatus === 'over' ? (
                <p className="text-xs font-semibold text-expense">Monthly limit exceeded for this period.</p>
              ) : (
                <p className="text-xs text-muted">Calculated from client-side transaction feed</p>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <MonthSelector monthKey={monthKey} onChange={onMonthChange} />
            <Button onClick={() => setOpen(true)}>Edit budget limits</Button>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 pt-6 border-t border-line/60">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Total Spent</p>
            <p className="mt-1 text-2xl font-bold tabular text-ink">{formatINR(totals.expenses)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Remaining Balance</p>
            <p className="mt-1 text-2xl font-bold tabular text-ink">{formatINR(remaining)}</p>
          </div>
        </div>

        <div className="mt-6">
          <BudgetProgress spent={totals.expenses} limit={budgets.monthlyTotal} />
        </div>
      </section>

      {/* Category Budgets Grid */}
      <section className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-base font-bold text-ink">Category Budget Limits</h3>
          <span className="text-xs text-faint">{budgets.categories.length} configured</span>
        </div>

        <div className="space-y-6">
          {budgets.categories.map((item) => {
            const spentAmt = spend[item.category] || 0
            const status = getBudgetStatus(spentAmt, item.limit)
            const remainingAmt = item.limit - spentAmt
            return (
              <div key={item.category} className="rounded-xl border border-line/60 bg-canvas p-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-sm text-ink">{item.category}</p>
                  <StatusBadge status={status} />
                </div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                  <span>
                    Limit: <strong className="text-ink tabular">{formatINR(item.limit)}</strong> · Spent:{' '}
                    <strong className="text-ink tabular">{formatINR(spentAmt)}</strong>
                  </span>
                  <span className="tabular font-medium">
                    Remaining: <strong className="text-ink">{formatINR(remainingAmt)}</strong>
                  </span>
                </div>
                <BudgetProgress spent={spentAmt} limit={item.limit} />
              </div>
            )
          })}
        </div>
      </section>

      {/* Edit Budget Limits Modal */}
      {open ? (
        <Modal title="Edit Budget Limits" subtitle="Configure total and category-level monthly limits." onClose={() => setOpen(false)}>
          <label className="block mb-5">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted">Total Monthly Budget (₹)</span>
            <input
              type="number"
              min="0"
              value={draftTotal}
              onChange={(event) => setDraftTotal(event.target.value)}
              className="w-full rounded-xl border border-line/80 bg-canvas px-3.5 py-2.5 text-xs text-ink outline-none focus:border-accent font-semibold"
            />
          </label>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Category Limits (₹)</p>
          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {draftCategories.map((item, index) => (
              <label key={item.category} className="block">
                <span className="mb-1 block text-xs text-muted">{item.category}</span>
                <input
                  type="number"
                  min="0"
                  value={item.limit}
                  onChange={(event) => {
                    const next = [...draftCategories]
                    next[index] = { ...item, limit: event.target.value }
                    setDraftCategories(next)
                  }}
                  className="w-full rounded-xl border border-line/80 bg-canvas px-3.5 py-2 text-xs text-ink outline-none focus:border-accent"
                />
              </label>
            ))}
          </div>
          <div className="mt-6 flex justify-end gap-2 pt-2 border-t border-line/60">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save}>Save limits</Button>
          </div>
        </Modal>
      ) : null}
    </div>
  )
}
