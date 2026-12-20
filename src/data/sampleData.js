export const CATEGORIES = [
  'Food',
  'Transport',
  'Shopping',
  'Bills',
  'Entertainment',
  'Education',
  'Health',
  'Rent',
  'Subscriptions',
  'Other',
]

export const PAYMENT_METHODS = ['UPI', 'Card', 'Cash', 'Bank transfer', 'Other']

export const PROFILE = {
  name: 'Aarav Mehta',
  email: 'aarav.demo@pbr.app',
  city: 'Bengaluru',
}

export const sampleBudgets = {
  monthlyTotal: 30000,
  categories: [
    { category: 'Food', limit: 6000 },
    { category: 'Transport', limit: 3000 },
    { category: 'Shopping', limit: 5000 },
    { category: 'Bills', limit: 8000 },
    { category: 'Entertainment', limit: 3000 },
  ],
}

export const sampleGoals = [
  { id: 'goal-laptop', name: 'Laptop', saved: 45000, target: 80000 },
  { id: 'goal-emergency', name: 'Emergency Fund', saved: 12000, target: 50000 },
  { id: 'goal-travel', name: 'Travel', saved: 8000, target: 25000 },
]

export const sampleRecurring = [
  {
    id: 'rec-netflix',
    merchant: 'Netflix',
    amount: 649,
    frequency: 'Monthly',
    nextDate: '2026-10-05',
    variable: false,
  },
  {
    id: 'rec-spotify',
    merchant: 'Spotify',
    amount: 119,
    frequency: 'Monthly',
    nextDate: '2026-10-05',
    variable: false,
  },
  {
    id: 'rec-rent',
    merchant: 'Rent',
    amount: 10000,
    frequency: 'Monthly',
    nextDate: '2026-09-30',
    variable: false,
  },
  {
    id: 'rec-electricity',
    merchant: 'Electricity',
    amount: null,
    frequency: 'Monthly',
    nextDate: '2026-10-10',
    variable: true,
  },
]

export const priorMonths = [
  { key: '2026-07', label: 'Jul', income: 50000, expenses: 15840 },
  { key: '2026-08', label: 'Aug', income: 50000, expenses: 17210 },
]

function tx(partial) {
  return {
    note: '',
    status: 'confirmed',
    source: 'bank-feed',
    type: 'expense',
    ...partial,
  }
}

export const sampleTransactions = [
  tx({
    id: 'tx-salary',
    merchant: 'Monthly salary',
    amount: 50000,
    type: 'income',
    date: '2026-09-01',
    category: 'Other',
    paymentMethod: 'Bank transfer',
    note: 'Demo salary credit',
  }),

  // Sep 1 – 15 Transactions (Total: ₹18,420)
  tx({ id: 'tx-swiggy-1', merchant: 'Swiggy', amount: 450, date: '2026-09-15', category: 'Food', paymentMethod: 'UPI', status: 'needs-review' }),
  tx({ id: 'tx-uber-1', merchant: 'Uber', amount: 280, date: '2026-09-15', category: 'Transport', paymentMethod: 'UPI' }),
  tx({ id: 'tx-zomato-1', merchant: 'Zomato', amount: 380, date: '2026-09-14', category: 'Food', paymentMethod: 'UPI' }),
  tx({ id: 'tx-metro-1', merchant: 'Metro', amount: 150, date: '2026-09-14', category: 'Transport', paymentMethod: 'UPI' }),
  tx({ id: 'tx-amazon-1', merchant: 'Amazon', amount: 1299, date: '2026-09-13', category: 'Shopping', paymentMethod: 'Card' }),
  tx({ id: 'tx-concert', merchant: 'Concert tickets', amount: 682, date: '2026-09-12', category: 'Entertainment', paymentMethod: 'Card' }),
  tx({ id: 'tx-grocery-1', merchant: 'Nature’s Basket', amount: 1250, date: '2026-09-12', category: 'Food', paymentMethod: 'UPI' }),
  tx({ id: 'tx-cafe-1', merchant: 'Third Wave Coffee', amount: 320, date: '2026-09-11', category: 'Food', paymentMethod: 'UPI', status: 'needs-review' }),
  tx({ id: 'tx-electricity', merchant: 'Electricity', amount: 1850, date: '2026-09-10', category: 'Bills', paymentMethod: 'UPI' }),
  tx({ id: 'tx-petrol', merchant: 'HP Petrol', amount: 900, date: '2026-09-10', category: 'Transport', paymentMethod: 'Cash' }),
  tx({ id: 'tx-movie', merchant: 'PVR Cinemas', amount: 450, date: '2026-09-09', category: 'Entertainment', paymentMethod: 'Card' }),
  tx({ id: 'tx-swiggy-2', merchant: 'Swiggy', amount: 410, date: '2026-09-09', category: 'Food', paymentMethod: 'UPI' }),
  tx({ id: 'tx-flipkart', merchant: 'Flipkart', amount: 2100, date: '2026-09-08', category: 'Shopping', paymentMethod: 'Card' }),
  tx({ id: 'tx-lunch', merchant: 'Office lunch', amount: 280, date: '2026-09-08', category: 'Food', paymentMethod: 'UPI' }),
  tx({ id: 'tx-uber-2', merchant: 'Uber', amount: 420, date: '2026-09-07', category: 'Transport', paymentMethod: 'UPI' }),
  tx({ id: 'tx-phone', merchant: 'Airtel', amount: 599, date: '2026-09-06', category: 'Bills', paymentMethod: 'UPI' }),
  tx({ id: 'tx-metro-2', merchant: 'Metro', amount: 150, date: '2026-09-06', category: 'Transport', paymentMethod: 'UPI' }),
  tx({ id: 'tx-netflix', merchant: 'Netflix', amount: 649, date: '2026-09-05', category: 'Entertainment', paymentMethod: 'Card', note: 'Monthly plan' }),
  tx({ id: 'tx-spotify', merchant: 'Spotify', amount: 119, date: '2026-09-05', category: 'Entertainment', paymentMethod: 'Card' }),
  tx({ id: 'tx-grocery-2', merchant: 'DMart', amount: 890, date: '2026-09-05', category: 'Food', paymentMethod: 'UPI' }),
  tx({ id: 'tx-books', merchant: 'Crossword', amount: 890, date: '2026-09-04', category: 'Education', paymentMethod: 'Card' }),
  tx({ id: 'tx-auto', merchant: 'Auto rickshaw', amount: 280, date: '2026-09-04', category: 'Transport', paymentMethod: 'Cash', status: 'needs-review' }),
  tx({ id: 'tx-zomato-2', merchant: 'Zomato', amount: 370, date: '2026-09-03', category: 'Food', paymentMethod: 'UPI' }),
  tx({ id: 'tx-misc', merchant: 'Stationery', amount: 260, date: '2026-09-03', category: 'Other', paymentMethod: 'Cash' }),
  tx({ id: 'tx-myntra', merchant: 'Myntra', amount: 1201, date: '2026-09-02', category: 'Shopping', paymentMethod: 'Card' }),
  tx({ id: 'tx-pharmacy', merchant: 'Apollo Pharmacy', amount: 540, date: '2026-09-02', category: 'Health', paymentMethod: 'UPI', status: 'needs-review' }),
  tx({ id: 'tx-cafe-2', merchant: 'Blue Tokai', amount: 500, date: '2026-09-01', category: 'Food', paymentMethod: 'UPI' }),
  tx({ id: 'tx-internet', merchant: 'JioFiber', amount: 751, date: '2026-09-01', category: 'Bills', paymentMethod: 'UPI' }),

  // Sep 16 – 24 Additional Transactions (Total: ₹4,200 | Final Sep Total: ₹22,620)
  tx({ id: 'tx-swiggy-3', merchant: 'Swiggy', amount: 540, date: '2026-09-17', category: 'Food', paymentMethod: 'UPI' }),
  tx({ id: 'tx-uber-3', merchant: 'Uber', amount: 350, date: '2026-09-18', category: 'Transport', paymentMethod: 'UPI' }),
  tx({ id: 'tx-grocery-3', merchant: 'Instamart', amount: 1120, date: '2026-09-20', category: 'Food', paymentMethod: 'UPI' }),
  tx({ id: 'tx-amazon-2', merchant: 'Amazon', amount: 1450, date: '2026-09-22', category: 'Shopping', paymentMethod: 'Card' }),
  tx({ id: 'tx-zomato-3', merchant: 'Zomato', amount: 740, date: '2026-09-24', category: 'Food', paymentMethod: 'UPI' }),

  // Items Flagged for Review / Duplicate Matching
  tx({
    id: 'tx-upi-unknown',
    merchant: 'UPI Transfer',
    amount: 0,
    date: '2026-09-16',
    category: 'Other',
    paymentMethod: 'UPI',
    status: 'needs-review',
    note: 'Amount missing — flagged for review',
  }),
  tx({
    id: 'tx-amazon-dup',
    merchant: 'Amazon',
    amount: 1299,
    date: '2026-09-13',
    category: 'Shopping',
    paymentMethod: 'Card',
    status: 'possible-duplicate',
    source: 'screenshot',
    note: 'Looks similar to the Amazon card charge',
    relatedId: 'tx-amazon-1',
  }),
  tx({
    id: 'tx-flipkart-dup',
    merchant: 'Flipkart',
    amount: 2100,
    date: '2026-09-08',
    category: 'Shopping',
    paymentMethod: 'UPI',
    status: 'possible-duplicate',
    source: 'csv',
    relatedId: 'tx-flipkart',
  }),
  tx({
    id: 'tx-swiggy-dup',
    merchant: 'Swiggy',
    amount: 450,
    date: '2026-09-15',
    category: 'Food',
    paymentMethod: 'UPI',
    status: 'possible-duplicate',
    source: 'shared',
    relatedId: 'tx-swiggy-1',
  }),
]

export const sampleUdhaar = [
  {
    id: 'udh-1',
    personName: 'Rohan Sharma',
    amount: 1200,
    direction: 'lent',
    note: 'Split dinner bill',
    date: '2026-09-14',
    settled: false,
  },
  {
    id: 'udh-2',
    personName: 'Ankit Verma',
    amount: 650,
    direction: 'borrowed',
    note: 'Metro card recharge',
    date: '2026-09-10',
    settled: false,
  },
  {
    id: 'udh-3',
    personName: 'Neha Gupta',
    amount: 800,
    direction: 'lent',
    note: 'Concert tickets advance',
    date: '2026-09-04',
    settled: true,
  },
]

function isoDateFromParts(year, monthIndex, day) {
  const d = new Date(year, monthIndex, day)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${dd}`
}

export function buildDemoWorkspace(referenceDate = new Date()) {
  const year = referenceDate.getFullYear()
  const monthIndex = referenceDate.getMonth()
  const todayDay = referenceDate.getDate()
  const maxBack = Math.max(0, todayDay - 1)

  const remapDay = (isoDate) => {
    const origDay = Math.min(24, Math.max(1, Number(isoDate.slice(8, 10)) || 1))
    if (origDay === 1 || maxBack === 0) return isoDateFromParts(year, monthIndex, 1)
    const mapped = 1 + Math.round(((origDay - 1) / 23) * maxBack)
    return isoDateFromParts(year, monthIndex, Math.min(todayDay, Math.max(1, mapped)))
  }

  return {
    profile: {
      name: PROFILE?.name || 'Prince (Demo)',
      welcomed: true,
    },
    transactions: sampleTransactions.map((item) => ({
      ...item,
      date: item.id === 'tx-salary' ? isoDateFromParts(year, monthIndex, 1) : remapDay(item.date),
    })),
    budgets: {
      ...sampleBudgets,
      categories: (sampleBudgets.categories || []).map((c) => ({ ...c })),
    },
    goals: sampleGoals.map((g) => ({ ...g })),
    recurring: sampleRecurring.map((r, index) => ({
      ...r,
      nextDate: isoDateFromParts(year, monthIndex, todayDay + 3 + index * 4),
    })),
    udhaar: sampleUdhaar.map((u) => ({
      ...u,
      date: remapDay(u.date),
    })),
  }
}
