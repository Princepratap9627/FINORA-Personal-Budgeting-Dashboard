import { formatMonthLabel, shiftMonthKey } from '../lib/money.js'

export default function MonthSelector({ monthKey, onChange }) {
  return (
    <div className="inline-flex items-center gap-1 rounded-xl border border-line bg-surface px-2 py-1 text-xs">
      <button
        type="button"
        onClick={() => onChange(shiftMonthKey(monthKey, -1))}
        aria-label="Previous month"
        className="rounded-lg px-2 py-1 text-muted transition-colors hover:bg-surface-2 hover:text-ink"
      >
        ←
      </button>
      <span className="min-w-[120px] text-center font-semibold text-ink">
        {formatMonthLabel(monthKey)}
      </span>
      <button
        type="button"
        onClick={() => onChange(shiftMonthKey(monthKey, 1))}
        aria-label="Next month"
        className="rounded-lg px-2 py-1 text-muted transition-colors hover:bg-surface-2 hover:text-ink"
      >
        →
      </button>
    </div>
  )
}
