import { useState } from 'react'
import Button from '../components/Button.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { formatDate, formatINR, toDateKey } from '../lib/money.js'

export default function Udhaar({ items, onAdd, onToggleSettled, onDelete }) {
  const [personName, setPersonName] = useState('')
  const [amount, setAmount] = useState('')
  const [direction, setDirection] = useState('lent')
  const [note, setNote] = useState('')

  function handleAdd(e) {
    e.preventDefault()
    const cleanName = personName.trim()
    const num = Number(amount)
    if (!cleanName || !num || num <= 0) return
    onAdd({
      personName: cleanName,
      amount: num,
      direction,
      note: note.trim(),
      date: toDateKey(new Date()),
    })
    setPersonName('')
    setAmount('')
    setNote('')
  }

  const totalLent = items
    .filter((i) => !i.settled && i.direction === 'lent')
    .reduce((s, i) => s + i.amount, 0)
  const totalBorrowed = items
    .filter((i) => !i.settled && i.direction === 'borrowed')
    .reduce((s, i) => s + i.amount, 0)

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">To Receive (Lent)</p>
          <p className="mt-1 text-2xl font-extrabold tabular text-income">{formatINR(totalLent)}</p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">To Pay (Borrowed)</p>
          <p className="mt-1 text-2xl font-extrabold tabular text-expense">{formatINR(totalBorrowed)}</p>
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-6">
        <h3 className="mb-4 text-sm font-bold text-ink">Add Udhaar Entry</h3>
        <form onSubmit={handleAdd} className="grid gap-3 sm:grid-cols-5">
          <input
            type="text"
            value={personName}
            onChange={(e) => setPersonName(e.target.value)}
            placeholder="Person name"
            className="rounded-xl border border-line/80 bg-canvas px-3 py-2 text-xs text-ink outline-none focus:border-accent"
          />
          <input
            type="number"
            min="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Amount (₹)"
            className="rounded-xl border border-line/80 bg-canvas px-3 py-2 text-xs text-ink outline-none focus:border-accent"
          />
          <select
            value={direction}
            onChange={(e) => setDirection(e.target.value)}
            className="rounded-xl border border-line/80 bg-canvas px-3 py-2 text-xs text-ink outline-none focus:border-accent"
          >
            <option value="lent">I lent (They owe me)</option>
            <option value="borrowed">I borrowed (I owe them)</option>
          </select>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Note (optional)"
            className="rounded-xl border border-line/80 bg-canvas px-3 py-2 text-xs text-ink outline-none focus:border-accent"
          />
          <Button type="submit" className="text-xs">
            Add entry
          </Button>
        </form>
      </section>

      {items.length === 0 ? (
        <EmptyState
          title="No udhaar entries"
          body="Track money lent to or borrowed from friends and family."
        />
      ) : (
        <section className="rounded-2xl border border-line bg-surface p-6">
          <div className="divide-y divide-line/40">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
              >
                <div>
                  <p className={`font-bold text-sm ${item.settled ? 'line-through text-muted' : 'text-ink'}`}>
                    {item.personName}
                  </p>
                  <p className="text-faint">
                    {item.direction === 'lent' ? 'You lent' : 'You borrowed'} · {formatDate(item.date)}
                    {item.note ? ` · ${item.note}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`font-bold tabular text-sm ${
                      item.settled
                        ? 'text-muted'
                        : item.direction === 'lent'
                          ? 'text-income'
                          : 'text-expense'
                    }`}
                  >
                    {formatINR(item.amount)}
                  </span>
                  <Button
                    variant="secondary"
                    className="px-2.5 py-1 text-[11px]"
                    onClick={() => onToggleSettled(item.id, !item.settled)}
                  >
                    {item.settled ? 'Reopen' : 'Mark settled'}
                  </Button>
                  <Button
                    variant="ghost"
                    className="px-2 py-1 text-[11px] text-expense"
                    onClick={() => onDelete(item.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
