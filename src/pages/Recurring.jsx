import EmptyState from '../components/EmptyState.jsx'
import { formatINR, formatDate } from '../lib/money.js'

export default function Recurring({ items }) {
  if (!items.length) {
    return (
      <EmptyState
        title="No recurring payments"
        body="Sample subscriptions and bills will appear here."
      />
    )
  }

  const fixedTotal = items
    .filter((item) => !item.variable && item.amount)
    .reduce((sum, item) => sum + item.amount, 0)

  return (
    <div className="space-y-6">
      {/* Total Monthly Recurring Summary Card */}
      <section className="rounded-2xl border border-line bg-surface p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Fixed Commitments</p>
            <p className="mt-1 text-2xl font-extrabold tracking-tight tabular text-ink">
              {formatINR(fixedTotal)} <span className="text-xs font-normal text-muted">/ month fixed</span>
            </p>
          </div>
          <span className="text-xs text-faint">
            {items.length} expected recurring bills & subscriptions
          </span>
        </div>
      </section>

      {/* Schedule Table */}
      <section className="rounded-2xl border border-line bg-surface p-6">
        <div className="hidden border-b border-line/60 pb-3 text-[11px] font-semibold uppercase tracking-wider text-faint md:grid md:grid-cols-4">
          <span>Merchant</span>
          <span>Amount</span>
          <span>Frequency</span>
          <span>Next Expected Date</span>
        </div>
        <div className="divide-y divide-line/40">
          {items.map((item) => (
            <div
              key={item.id}
              className="grid gap-1 py-4 md:grid-cols-4 md:items-center text-xs transition-colors hover:bg-surface-2/30 px-1 rounded-lg"
            >
              <p className="font-bold text-ink text-sm">{item.merchant}</p>
              <p className="tabular font-bold text-ink">
                {item.variable ? (
                  <span className="text-warning font-medium">Variable</span>
                ) : (
                  formatINR(item.amount)
                )}
              </p>
              <p className="text-muted">{item.frequency}</p>
              <p className="text-muted">{formatDate(item.nextDate)}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
