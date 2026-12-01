import { formatSignedINR, formatShortDate } from '../lib/money.js'
import StatusBadge from './StatusBadge.jsx'

export default function TransactionItem({ transaction, onClick }) {
  const isIncome = transaction.type === 'income'

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3.5 rounded-xl px-3 py-3 text-left transition-all hover:bg-surface-2/60 border border-transparent hover:border-line/40"
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-2/80 border border-line/60 text-xs font-bold text-ink">
        {transaction.merchant.slice(0, 1)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-semibold text-ink">{transaction.merchant}</p>
          {transaction.status !== 'confirmed' ? (
            <StatusBadge status={transaction.status} />
          ) : null}
        </div>
        <p className="mt-0.5 truncate text-xs text-muted">
          {transaction.category} · {transaction.paymentMethod} · {formatShortDate(transaction.date)}
        </p>
      </div>
      <p className={`shrink-0 text-sm font-semibold tabular ${isIncome ? 'text-income' : 'text-ink'}`}>
        {formatSignedINR(transaction.amount, transaction.type)}
      </p>
    </button>
  )
}
