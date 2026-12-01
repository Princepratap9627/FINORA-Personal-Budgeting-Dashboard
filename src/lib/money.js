export function formatINR(amount) {
  const value = Number(amount) || 0
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatSignedINR(amount, type) {
  const formatted = formatINR(amount)
  if (type === 'income') return `+${formatted}`
  return `−${formatted}`
}

export function formatDate(iso) {
  if (!iso) return '—'
  const date = new Date(`${iso}T00:00:00`)
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatShortDate(iso) {
  if (!iso) return '—'
  const date = new Date(`${iso}T00:00:00`)
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export function isCounted(transaction) {
  return transaction.status !== 'possible-duplicate' && transaction.status !== 'duplicate'
}

export function getTotals(transactions) {
  let income = 0
  let expenses = 0

  for (const item of transactions) {
    if (!isCounted(item)) continue
    if (item.type === 'income') income += item.amount
    else expenses += item.amount
  }

  return {
    income,
    expenses,
    balance: income - expenses,
    savings: income - expenses,
  }
}

export function getCategorySpend(transactions) {
  const spend = {}
  for (const item of transactions) {
    if (!isCounted(item) || item.type !== 'expense') continue
    spend[item.category] = (spend[item.category] || 0) + item.amount
  }
  return spend
}

export function getBudgetStatus(spent, limit) {
  if (!limit) return 'none'
  const ratio = spent / limit
  if (ratio > 1) return 'over'
  if (ratio >= 0.8) return 'approaching'
  return 'healthy'
}

export function getCurrentDate() {
  return new Date()
}

export function getCurrentMonthKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

export function shiftMonthKey(monthKey, delta) {
  const [y, m] = monthKey.split('-').map(Number)
  const d = new Date(y, m - 1 + delta, 1)
  return getCurrentMonthKey(d)
}

export function formatMonthLabel(monthKey) {
  const [y, m] = monthKey.split('-').map(Number)
  const d = new Date(y, m - 1, 1)
  return d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
}

export function filterByMonth(transactions, monthKey) {
  if (!monthKey) return transactions
  return transactions.filter((t) => (t.date || '').startsWith(monthKey))
}

export function daysLeftInMonth(from = new Date()) {
  const year = from.getFullYear()
  const month = from.getMonth()
  const last = new Date(year, month + 1, 0).getDate()
  return Math.max(1, last - from.getDate())
}

export function greetingForHour(hour = new Date().getHours()) {
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function toDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getDailySpend(transactions, days) {
  const map = new Map()
  const today = new Date()

  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date(today)
    date.setDate(today.getDate() - i)
    const key = toDateKey(date)
    map.set(key, 0)
  }

  for (const item of transactions) {
    if (!isCounted(item) || item.type !== 'expense') continue
    if (map.has(item.date)) {
      map.set(item.date, map.get(item.date) + item.amount)
    }
  }

  return [...map.entries()].map(([date, amount]) => ({
    date,
    label: new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    }),
    amount,
  }))
}
