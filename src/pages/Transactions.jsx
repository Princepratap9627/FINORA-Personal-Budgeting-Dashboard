import { useMemo, useState } from 'react'
import TransactionTable from '../components/TransactionTable.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Button from '../components/Button.jsx'
import { IconPlus, IconSearch } from '../components/Icons.jsx'
import { CATEGORIES, PAYMENT_METHODS } from '../lib/constants.js'
import { getCurrentDate, toDateKey } from '../lib/money.js'

export default function Transactions({ transactions, onOpenAdd, onImportBankFeed }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [type, setType] = useState('all')
  const [method, setMethod] = useState('all')
  const [status, setStatus] = useState('all')
  const [range, setRange] = useState('month')

  const filtered = useMemo(() => {
    const now = getCurrentDate()
    const monthPrefix = toDateKey(now).slice(0, 7)
    const last7 = new Date(now)
    last7.setDate(now.getDate() - 7)
    const last7Key = toDateKey(last7)

    return transactions.filter((item) => {
      const text = `${item.merchant} ${item.note} ${item.category}`.toLowerCase()
      if (query && !text.includes(query.toLowerCase())) return false
      if (category !== 'all' && item.category !== category) return false
      if (type !== 'all' && item.type !== type) return false
      if (method !== 'all' && item.paymentMethod !== method) return false
      if (status !== 'all' && item.status !== status) return false
      if (range === 'month' && !item.date.startsWith(monthPrefix)) return false
      if (range === '7d' && item.date < last7Key) return false
      return true
    })
  }, [transactions, query, category, type, method, status, range])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-semibold text-muted">{filtered.length} transactions</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent-dim px-2.5 py-0.5 text-xs font-semibold text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Simulated Bank Feed
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onImportBankFeed ? (
            <Button variant="secondary" onClick={onImportBankFeed}>
              Import Bank Feed
            </Button>
          ) : null}
          <Button onClick={onOpenAdd}>
            <IconPlus size={16} />
            Add transaction
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <label className="relative block">
          <span className="sr-only">Search transactions</span>
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint">
            <IconSearch size={16} />
          </span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search merchant, category, or note…"
            className="w-full rounded-xl border border-line/80 bg-surface px-10 py-2.5 text-xs text-ink outline-none transition-colors focus:border-accent/60 placeholder:text-faint"
          />
        </label>
        <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1">
          <FilterSelect label="Date" value={range} onChange={setRange}>
            <option value="all">All dates</option>
            <option value="month">This month</option>
            <option value="7d">Last 7 days</option>
          </FilterSelect>
          <FilterSelect label="Category" value={category} onChange={setCategory}>
            <option value="all">All categories</option>
            {CATEGORIES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </FilterSelect>
          <FilterSelect label="Type" value={type} onChange={setType}>
            <option value="all">All types</option>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </FilterSelect>
          <FilterSelect label="Payment" value={method} onChange={setMethod}>
            <option value="all">All methods</option>
            {PAYMENT_METHODS.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </FilterSelect>
          <FilterSelect label="Status" value={status} onChange={setStatus}>
            <option value="all">All statuses</option>
            <option value="confirmed">Confirmed</option>
            <option value="needs-review">Needs review</option>
            <option value="possible-duplicate">Possible duplicate</option>
            <option value="duplicate">Duplicate</option>
          </FilterSelect>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-md">
        {filtered.length ? (
          <TransactionTable transactions={filtered} />
        ) : (
          <EmptyState
            title="No transactions found"
            body="Try adjusting your filter criteria, or add a manual transaction."
            action={<Button onClick={onOpenAdd}>Add transaction</Button>}
          />
        )}
      </div>
    </div>
  )
}

function FilterSelect({ label, value, onChange, children }) {
  return (
    <label className="shrink-0">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="rounded-xl border border-line/80 bg-surface px-3 py-1.5 text-xs text-ink font-medium outline-none transition-colors hover:border-line"
      >
        {children}
      </select>
    </label>
  )
}
