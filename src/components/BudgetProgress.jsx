import { getBudgetStatus } from '../lib/money.js'

export default function BudgetProgress({ spent, limit, label }) {
  const status = getBudgetStatus(spent, limit)
  const ratio = limit ? Math.min(spent / limit, 1) : 0
  const bar =
    status === 'over'
      ? 'bg-expense'
      : status === 'approaching'
        ? 'bg-warning'
        : 'bg-accent'

  const percentage = Math.round(ratio * 100)

  return (
    <div>
      {label ? (
        <div className="mb-2 flex items-baseline justify-between gap-3">
          <span className="text-sm font-medium">{label}</span>
          <span className="text-xs text-muted tabular font-medium">
            {percentage}%
          </span>
        </div>
      ) : null}
      <div
        className="h-2 overflow-hidden rounded-full bg-surface-2/80 border border-line/40"
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ${bar}`}
          style={{ width: `${Math.min(ratio * 100, 100)}%` }}
        />
      </div>
    </div>
  )
}
