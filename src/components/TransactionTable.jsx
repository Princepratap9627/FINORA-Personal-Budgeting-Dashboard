import { formatSignedINR, formatDate } from '../lib/money.js'
import StatusBadge from './StatusBadge.jsx'
import TransactionItem from './TransactionItem.jsx'

export default function TransactionTable({ transactions }) {
  if (!transactions.length) return null

  return (
    <>
      <div className="md:hidden divide-y divide-line/60">
        {transactions.map((item) => (
          <TransactionItem key={item.id} transaction={item} />
        ))}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="text-[11px] uppercase tracking-wider text-faint border-b border-line/60 bg-surface-2/30">
            <tr>
              <th className="px-4 py-3 font-semibold">Merchant</th>
              <th className="px-4 py-3 font-semibold">Category</th>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 font-semibold">Payment method</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/40">
            {transactions.map((item) => (
              <tr key={item.id} className="transition-colors hover:bg-surface-2/50">
                <td className="px-4 py-3.5 font-semibold text-ink">{item.merchant}</td>
                <td className="px-4 py-3.5 text-xs text-muted font-medium">{item.category}</td>
                <td className="px-4 py-3.5 text-xs text-muted">{formatDate(item.date)}</td>
                <td className="px-4 py-3.5 text-xs text-muted">{item.paymentMethod}</td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={item.status} />
                </td>
                <td
                  className={`px-4 py-3.5 text-right text-sm font-semibold tabular ${
                    item.type === 'income' ? 'text-income' : 'text-ink'
                  }`}
                >
                  {formatSignedINR(item.amount, item.type)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
