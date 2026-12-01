import { useState } from 'react'
import Button from '../components/Button.jsx'
import EmptyState from '../components/EmptyState.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { CATEGORIES } from '../data/sampleData.js'
import { formatINR, formatDate } from '../lib/money.js'
import { autoCategorize } from '../lib/rulesEngine.js'

export default function Reconciliation({ transactions, onUpdate }) {
  const review = transactions.filter((item) => item.status === 'needs-review')
  const duplicates = transactions.filter((item) => item.status === 'possible-duplicate')
  const categorized = transactions.filter(
    (item) => item.status === 'confirmed' && item.category && item.category !== '',
  )
  const [changingId, setChangingId] = useState(null)

  return (
    <div className="space-y-8">
      {/* Top Workflow Summary Card */}
      <section className="grid gap-4 rounded-2xl border border-line bg-surface p-6 sm:grid-cols-3">
        <Summary label="Bank Feed Transactions" value={transactions.length} hint="Total loaded items" />
        <Summary label="Categorized & Reconciled" value={categorized.length} hint="Confirmed transactions" />
        <Summary label="Needs Attention" value={review.length + duplicates.length} hint="Review queue + duplicates" tone={review.length + duplicates.length > 0 ? 'warning' : 'ink'} />
      </section>

      {/* Review Queue Section */}
      <section className="space-y-4">
        <div>
          <h3 className="text-base font-bold text-ink">Category Review Queue</h3>
          <p className="mt-0.5 text-xs text-muted">
            Confirm auto-suggested categories or choose a replacement. Powered by FINORA Rules Engine.
          </p>
        </div>

        <div className="space-y-3">
          {review.length ? (
            review.map((item) => {
              const ruleMatch = autoCategorize(item.merchant)
              const suggestedCategory = item.category || ruleMatch.category
              return (
                <div key={item.id} className="rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-line/80">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-base font-semibold text-ink">{item.merchant}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        <span className="font-bold tabular text-ink">{formatINR(item.amount)}</span> · {formatDate(item.date)} · {item.paymentMethod}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                        <span className="text-muted">Suggested Category:</span>
                        <span className="font-bold text-accent">{suggestedCategory}</span>
                        {ruleMatch.matchedRule ? (
                          <span className="rounded-full bg-accent/10 border border-accent/20 px-2 py-0.5 text-[10px] font-medium text-accent">
                            Matched rule: "{ruleMatch.keywordMatched}"
                          </span>
                        ) : (
                          <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[10px] text-faint">
                            Unmatched — default suggestion
                          </span>
                        )}
                      </div>
                    </div>
                    <StatusBadge status="needs-review" />
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2 pt-2 border-t border-line/40">
                    <Button
                      onClick={() =>
                        onUpdate(item.id, { category: suggestedCategory, status: 'confirmed' })
                      }
                    >
                      Confirm category
                    </Button>
                    <Button variant="secondary" onClick={() => setChangingId(changingId === item.id ? null : item.id)}>
                      {changingId === item.id ? 'Cancel' : 'Change category'}
                    </Button>
                  </div>
                  {changingId === item.id ? (
                    <div className="mt-3 rounded-xl border border-line/80 bg-canvas p-3">
                      <label className="block text-xs font-semibold text-muted mb-1.5">
                        Select new category for "{item.merchant}":
                      </label>
                      <select
                        defaultValue={item.category}
                        onChange={(event) => {
                          onUpdate(item.id, { category: event.target.value, status: 'confirmed' })
                          setChangingId(null)
                        }}
                        className="w-full rounded-lg border border-line/80 bg-surface px-3 py-2 text-xs text-ink outline-none focus:border-accent sm:w-64"
                      >
                        {CATEGORIES.map((category) => (
                          <option key={category}>{category}</option>
                        ))}
                      </select>
                    </div>
                  ) : null}
                </div>
              )
            })
          ) : (
            <EmptyState
              title="Review queue empty"
              body="All bank feed items have been reviewed and confirmed."
            />
          )}
        </div>
      </section>

      {/* Duplicate Resolution Section */}
      <section className="space-y-4">
        <div>
          <h3 className="text-base font-bold text-ink">Possible Duplicates</h3>
          <p className="mt-0.5 text-xs text-muted">
            Side-by-side record comparison. Keep both records or mark one as duplicate to exclude it from totals.
          </p>
        </div>

        <div className="space-y-4">
          {duplicates.length ? (
            duplicates.map((item) => {
              const related = transactions.find((other) => other.id === item.relatedId)
              return (
                <div key={item.id} className="rounded-2xl border border-line bg-surface p-5">
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div>
                      <p className="font-semibold text-ink">{item.merchant}</p>
                      <p className="mt-0.5 text-xs text-muted">Flagged as possible duplicate record</p>
                    </div>
                    <StatusBadge status="possible-duplicate" />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <DupCard title="Imported Record" item={item} />
                    <DupCard title="Matching Ledger Record" item={related} />
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2 pt-2 border-t border-line/40">
                    <Button
                      variant="secondary"
                      onClick={() => onUpdate(item.id, { status: 'confirmed' })}
                    >
                      Keep both records
                    </Button>
                    <Button onClick={() => onUpdate(item.id, { status: 'duplicate' })}>
                      Mark duplicate (Exclude)
                    </Button>
                  </div>
                </div>
              )
            })
          ) : (
            <EmptyState
              title="No duplicate conflicts"
              body="No duplicate transaction pairs detected in current ledger."
            />
          )}
        </div>
      </section>
    </div>
  )
}

function Summary({ label, value, hint, tone = 'ink' }) {
  const tones = {
    ink: 'text-ink',
    warning: 'text-warning',
  }

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</p>
      <p className={`mt-1 text-2xl font-extrabold tabular ${tones[tone]}`}>{value}</p>
      <p className="mt-0.5 text-xs text-faint">{hint}</p>
    </div>
  )
}

function DupCard({ title, item }) {
  if (!item) {
    return (
      <div className="rounded-xl border border-line/60 bg-canvas p-3.5 text-xs text-muted">{title}: missing</div>
    )
  }
  return (
    <div className="rounded-xl border border-line/60 bg-canvas p-3.5 text-xs">
      <p className="font-semibold text-faint uppercase text-[10px] tracking-wider">{title}</p>
      <p className="mt-1 font-bold text-ink">{item.merchant}</p>
      <p className="mt-1 text-muted">
        <span className="font-bold text-ink tabular">{formatINR(item.amount)}</span> · {formatDate(item.date)}
      </p>
      <p className="mt-0.5 text-faint">
        Method: {item.paymentMethod} · Source: {item.source}
      </p>
    </div>
  )
}
