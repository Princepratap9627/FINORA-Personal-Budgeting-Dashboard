const STYLES = {
  confirmed: { bg: 'bg-income/10 text-income border-income/20', dot: 'bg-income' },
  'needs-review': { bg: 'bg-warning/10 text-warning border-warning/20', dot: 'bg-warning' },
  'possible-duplicate': { bg: 'bg-info/10 text-info border-info/20', dot: 'bg-info' },
  duplicate: { bg: 'bg-surface-2 text-muted border-line/60', dot: 'bg-faint' },
  healthy: { bg: 'bg-income/10 text-income border-income/20', dot: 'bg-income' },
  approaching: { bg: 'bg-warning/10 text-warning border-warning/20', dot: 'bg-warning' },
  over: { bg: 'bg-expense/10 text-expense border-expense/20', dot: 'bg-expense' },
  income: { bg: 'bg-income/10 text-income border-income/20', dot: 'bg-income' },
  expense: { bg: 'bg-expense/10 text-expense border-expense/20', dot: 'bg-expense' },
  demo: { bg: 'bg-accent-dim text-accent border-accent/20', dot: 'bg-accent' },
}

const LABELS = {
  confirmed: 'Confirmed',
  'needs-review': 'Needs review',
  'possible-duplicate': 'Possible duplicate',
  duplicate: 'Duplicate',
  healthy: 'Healthy',
  approaching: 'Approaching limit',
  over: 'Over budget',
  income: 'Income',
  expense: 'Expense',
  demo: 'Demo',
}

export default function StatusBadge({ status }) {
  const current = STYLES[status] || { bg: 'bg-surface-2 text-muted border-line/60', dot: 'bg-muted' }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium backdrop-blur-sm ${current.bg}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${current.dot}`} />
      {LABELS[status] || status}
    </span>
  )
}
