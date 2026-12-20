import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react'
import AppShell from './components/AppShell.jsx'
import AddTransactionModal from './components/AddTransactionModal.jsx'
import LoginScreen from './components/LoginScreen.jsx'
import WelcomeModal from './components/WelcomeModal.jsx'
import Toast from './components/Toast.jsx'
import Button from './components/Button.jsx'

const Overview = lazy(() => import('./pages/Overview.jsx'))
const Transactions = lazy(() => import('./pages/Transactions.jsx'))
const Reconciliation = lazy(() => import('./pages/Reconciliation.jsx'))
const Budgets = lazy(() => import('./pages/Budgets.jsx'))
const Analytics = lazy(() => import('./pages/Analytics.jsx'))
const Goals = lazy(() => import('./pages/Goals.jsx'))
const Recurring = lazy(() => import('./pages/Recurring.jsx'))
const Udhaar = lazy(() => import('./pages/Udhaar.jsx'))
const Settings = lazy(() => import('./pages/Settings.jsx'))
import {
  getCurrentMonthKey,
} from './lib/money.js'
import {
  loadThemePreference,
  resolveTheme,
  saveThemePreference,
} from './lib/storage.js'
import { supabase, isSupabaseConfigured } from './lib/supabase.js'
import { signOutUser } from './lib/auth.js'
import {
  clearUserFinancialData,
  deleteUdhaarRow,
  fetchUdhaar,
  fetchWorkspaceData,
  insertGoal,
  insertTransaction,
  insertUdhaar,
  saveBudgetLimits,
  toggleUdhaarSettled,
  updateTransactionRow,
} from './lib/db.js'

const PAGE_COPY = {
  overview: { title: 'Overview', subtitle: 'A calm snapshot of this month.' },
  transactions: { title: 'Transactions', subtitle: 'Track and organize your spending.' },
  reconciliation: {
    title: 'Reconciliation',
    subtitle: 'Review transactions that need your attention.',
  },
  budgets: { title: 'Budgets', subtitle: 'Set limits and see what remains.' },
  analytics: { title: 'Analytics', subtitle: 'Simple trends from your transactions.' },
  goals: { title: 'Goals', subtitle: 'Savings targets for your future.' },
  recurring: { title: 'Recurring', subtitle: 'Expected bills and subscriptions.' },
  udhaar: { title: 'Udhaar', subtitle: 'Track money lent and borrowed.' },
  settings: { title: 'Settings', subtitle: 'Account and workspace preferences.' },
}

export default function App() {
  const [session, setSession] = useState(null)
  const [demoMode, setDemoMode] = useState(false)
  const [authReady, setAuthReady] = useState(false)
  const [dataLoading, setDataLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [page, setPage] = useState('overview')
  const [selectedMonth, setSelectedMonth] = useState(() => getCurrentMonthKey())

  const [profile, setProfile] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [budgets, setBudgets] = useState({ monthlyTotal: 0, categories: [] })
  const [goals, setGoals] = useState([])
  const [recurring, setRecurring] = useState([])
  const [udhaar, setUdhaar] = useState([])

  const [themePref, setThemePref] = useState(() => loadThemePreference())
  const [addOpen, setAddOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [notesOpen, setNotesOpen] = useState(false)

  // 1. Theme setup
  useEffect(() => {
    document.documentElement.dataset.theme = resolveTheme(themePref)
    saveThemePreference(themePref)
    if (themePref !== 'system') return undefined
    const media = window.matchMedia('(prefers-color-scheme: light)')
    const onChange = () => {
      document.documentElement.dataset.theme = resolveTheme('system')
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [themePref])

  // 2. Supabase Auth listener
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthReady(true)
      return undefined
    }

    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      setSession(initialSession)
      setAuthReady(true)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (nextSession) setDemoMode(false)
      setSession(nextSession)
      if (!nextSession) {
        setProfile(null)
        setTransactions([])
        setBudgets({ monthlyTotal: 30000, categories: [] })
        setGoals([])
        setRecurring([])
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  // 3. Load user data from Supabase
  const loadUserWorkspace = useCallback(async (userId) => {
    setDataLoading(true)
    setLoadError('')
    try {
      const [data, udhaarData] = await Promise.all([
        fetchWorkspaceData(userId),
        fetchUdhaar(userId),
      ])
      setProfile(data.profile)
      setTransactions(data.transactions)
      setBudgets(data.budgets)
      setGoals(data.goals)
      setRecurring(data.recurring)
      setUdhaar(udhaarData)
    } catch (err) {
      console.error('Error loading workspace:', err)
      setLoadError(err.message || 'Failed to load your financial data.')
    } finally {
      setDataLoading(false)
    }
  }, [])

  useEffect(() => {
    if (session?.user?.id) {
      loadUserWorkspace(session.user.id)
    }
  }, [session?.user?.id, loadUserWorkspace])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 2800)
    return () => window.clearTimeout(timer)
  }, [toast])

  const reviewCount = useMemo(
    () =>
      transactions.filter(
        (item) => item.status === 'needs-review' || item.status === 'possible-duplicate',
      ).length,
    [transactions],
  )

  const currentUser = session?.user
    ? {
        id: session.user.id,
        name: profile?.full_name || session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'User',
        email: session.user.email,
        phone: profile?.phone || '',
      }
    : null

  const copy = PAGE_COPY[page]

  async function handleLogout() {
    try {
      await signOutUser()
      setToast('Logged out successfully.')
    } catch (err) {
      setToast(err.message || 'Failed to log out.')
    }
  }

  async function addTransaction(item) {
    if (!session?.user?.id) return
    try {
      const saved = await insertTransaction(session.user.id, item)
      setTransactions((current) => [saved, ...current])
      setToast('Transaction saved.')
    } catch (err) {
      setToast(err.message || 'Could not save transaction.')
    }
  }

  async function updateTransaction(id, patch) {
    if (!session?.user?.id) return
    try {
      const updated = await updateTransactionRow(session.user.id, id, patch)
      setTransactions((current) =>
        current.map((item) => (item.id === id ? updated : item)),
      )
      setToast('Updated.')
    } catch (err) {
      setToast(err.message || 'Could not update transaction.')
    }
  }

  async function dismissWelcome() {
    setProfile((p) => (p ? { ...p, welcomed: true } : p))
    if (session?.user?.id && supabase) {
      await supabase.from('profiles').update({ welcomed: true }).eq('id', session.user.id)
    }
  }

  function exportData() {
    const blob = new Blob(
      [JSON.stringify({ transactions, budgets, goals }, null, 2)],
      { type: 'application/json' },
    )
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'finora-data.json'
    link.click()
    URL.revokeObjectURL(url)
    setToast('Exported your data as JSON.')
  }

  function exportCSV() {
    const header = 'date,merchant,amount,type,category,paymentMethod,status,note\n'
    const rows = transactions
      .map((t) =>
        [t.date, `"${(t.merchant || '').replace(/"/g, '""')}"`, t.amount, t.type, t.category, t.paymentMethod, t.status, `"${(t.note || '').replace(/"/g, '""')}"`].join(','),
      )
      .join('\n')
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'finora-transactions.csv'
    link.click()
    URL.revokeObjectURL(url)
    setToast('Exported transactions as CSV.')
  }

  async function deleteAccount() {
    if (demoMode) {
      setToast('Demo mode has no cloud account. Click Exit Demo to return to sign in.')
      return
    }
    if (!session?.user?.id) return
    if (!window.confirm('This will permanently delete all your financial data and sign you out. Continue?')) {
      return
    }
    try {
      await clearUserFinancialData(session.user.id)
      const { error: fnError } = await supabase.functions.invoke('delete-account')
      if (fnError) throw fnError
      await signOutUser()
      setToast('Your account and all data have been permanently deleted.')
    } catch (err) {
      setToast(err.message || 'Failed to delete account data.')
    }
  }

  async function clearData() {
    if (demoMode) {
      if (!window.confirm('Clear the current demo transactions, budgets, and goals?')) {
        return
      }
      setTransactions([])
      setGoals([])
      setRecurring([])
      setUdhaar([])
      setBudgets({ monthlyTotal: 30000, categories: [] })
      setToast('Demo data cleared. Exit Demo and re-enter to restore sample data.')
      return
    }
    if (!session?.user?.id) return
    if (!window.confirm('Are you sure you want to clear all your transactions, budgets, and goals? This cannot be undone.')) {
      return
    }
    try {
      await clearUserFinancialData(session.user.id)
      setTransactions([])
      setGoals([])
      setRecurring([])
      setBudgets({ monthlyTotal: 30000, categories: [] })
      setToast('All your financial data has been cleared.')
    } catch (err) {
      setToast(err.message || 'Failed to clear data.')
    }
  }

  async function enterDemoMode() {
    const { buildDemoWorkspace } = await import('./data/sampleData.js')
    const now = new Date()
    const currentKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    const demo = buildDemoWorkspace(now)
    setSelectedMonth(currentKey)
    setProfile(demo.profile)
    setTransactions(demo.transactions)
    setBudgets(demo.budgets)
    setGoals(demo.goals)
    setRecurring(demo.recurring)
    setUdhaar(demo.udhaar)
    setLoadError('')
    setDataLoading(false)
    setPage('overview')
    setDemoMode(true)
    setToast('Live Demo mode active — all sample figures are local.')
  }

  function handleDemoAddTransaction(item) {
    const saved = {
      id: `demo-${Date.now()}`,
      status: 'confirmed',
      source: 'manual',
      note: '',
      ...item,
    }
    setTransactions((cur) => [saved, ...cur])
    setAddOpen(false)
    setToast('Transaction added in Demo Mode.')
  }

  function handleDemoUpdateTransaction(id, patch) {
    setTransactions((cur) => cur.map((t) => (t.id === id ? { ...t, ...patch } : t)))
  }

  function handleDemoLogout() {
    setDemoMode(false)
    setPage('overview')
    setAddOpen(false)
    setNotesOpen(false)
  }

  if (!authReady) {
    return (
      <Screen>
        <div className="flex flex-col items-center gap-3">
          <div className="h-6 w-6 rounded-full border-2 border-accent border-t-transparent animate-spin" />
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Loading FINORA…</p>
        </div>
      </Screen>
    )
  }

  if (!session && !demoMode) {
    return <LoginScreen onEnterDemo={enterDemoMode} />
  }

  if (dataLoading && transactions.length === 0) {
    return (
      <Screen>
        <div className="flex flex-col items-center gap-3">
          <div className="h-6 w-6 rounded-full border-2 border-accent border-t-transparent animate-spin" />
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Syncing your workspace…</p>
        </div>
      </Screen>
    )
  }

  if (loadError) {
    return (
      <Screen>
        <h1 className="text-lg font-semibold">Couldn’t load your data</h1>
        <p className="mt-2 max-w-sm text-sm text-muted">{loadError}</p>
        <div className="mt-5 flex gap-3">
          <Button onClick={() => loadUserWorkspace(session.user.id)}>Retry</Button>
          <Button variant="ghost" onClick={handleLogout}>Log out</Button>
        </div>
      </Screen>
    )
  }

  const shellUser = demoMode
    ? { name: profile?.name || 'Prince (Demo)', email: 'demo@finora.app', phone: 'Demo Workspace', isDemo: true }
    : currentUser

  return (
    <>
      <AppShell
        page={page}
        onNavigate={setPage}
        title={copy.title}
        subtitle={demoMode ? `${copy.subtitle} · Live Demo` : copy.subtitle}
        reviewCount={reviewCount}
        onOpenNotifications={() => setNotesOpen(true)}
        currentUser={shellUser}
        action={
          page === 'transactions' || page === 'overview' ? (
            <Button className="hidden sm:inline-flex" onClick={() => setAddOpen(true)}>
              Add
            </Button>
          ) : null
        }
      >
        <Suspense fallback={<div className="py-12 text-center text-xs text-muted">Loading…</div>}>
          {page === 'overview' && (
          <Overview
            transactions={transactions}
            budgets={budgets}
            monthKey={selectedMonth}
            onMonthChange={setSelectedMonth}
            onOpenAdd={() => setAddOpen(true)}
            onViewTransactions={() => setPage('transactions')}
          />
        )}
        {page === 'transactions' && (
          <Transactions
            transactions={transactions}
            onOpenAdd={() => setAddOpen(true)}
          />
        )}
        {page === 'reconciliation' && (
          <Reconciliation
            transactions={transactions}
            onUpdate={demoMode ? handleDemoUpdateTransaction : updateTransaction}
          />
        )}
        {page === 'budgets' && (
          <Budgets
            transactions={transactions}
            budgets={budgets}
            monthKey={selectedMonth}
            onMonthChange={setSelectedMonth}
            onSaveBudgets={async (next) => {
              if (demoMode) {
                setBudgets(next)
                setToast('Budget limits saved (Demo).')
                return
              }
              try {
                await saveBudgetLimits(session.user.id, next)
                setBudgets(next)
                setToast('Budget limits saved.')
              } catch (err) {
                setToast(err.message || 'Failed to save budgets.')
              }
            }}
          />
        )}
        {page === 'analytics' && (
          <Analytics
            transactions={transactions}
            monthKey={selectedMonth}
            onMonthChange={setSelectedMonth}
          />
        )}
        {page === 'goals' && (
          <Goals
            goals={goals}
            onAddGoal={async (goal) => {
              if (demoMode) {
                setGoals((current) => [{ id: `demo-goal-${Date.now()}`, ...goal }, ...current])
                setToast('Goal created (Demo).')
                return
              }
              try {
                const saved = await insertGoal(session.user.id, goal)
                setGoals((current) => [saved, ...current])
                setToast('Goal created.')
              } catch (err) {
                setToast(err.message || 'Failed to create goal.')
              }
            }}
          />
        )}
        {page === 'recurring' && <Recurring items={recurring} />}
        {page === 'udhaar' && (
          <Udhaar
            items={udhaar}
            onAdd={async (entry) => {
              if (demoMode) {
                setUdhaar((cur) => [{ id: `demo-udh-${Date.now()}`, settled: false, ...entry }, ...cur])
                setToast('Udhaar entry added (Demo).')
                return
              }
              try {
                const saved = await insertUdhaar(session.user.id, entry)
                setUdhaar((cur) => [saved, ...cur])
                setToast('Udhaar entry added.')
              } catch (err) {
                setToast(err.message || 'Failed to add udhaar.')
              }
            }}
            onToggleSettled={async (id, settled) => {
              if (demoMode) {
                setUdhaar((cur) => cur.map((i) => (i.id === id ? { ...i, settled } : i)))
                return
              }
              try {
                await toggleUdhaarSettled(session.user.id, id, settled)
                setUdhaar((cur) => cur.map((i) => (i.id === id ? { ...i, settled } : i)))
              } catch (err) {
                setToast(err.message || 'Failed to update.')
              }
            }}
            onDelete={async (id) => {
              if (demoMode) {
                setUdhaar((cur) => cur.filter((i) => i.id !== id))
                setToast('Entry deleted (Demo).')
                return
              }
              try {
                await deleteUdhaarRow(session.user.id, id)
                setUdhaar((cur) => cur.filter((i) => i.id !== id))
                setToast('Entry deleted.')
              } catch (err) {
                setToast(err.message || 'Failed to delete.')
              }
            }}
          />
        )}
        {page === 'settings' && (
          <Settings
            theme={themePref}
            onThemeChange={setThemePref}
            onExport={exportData}
            onExportCSV={exportCSV}
            onClear={clearData}
            onDeleteAccount={deleteAccount}
            currentUser={shellUser}
            onLogout={demoMode ? handleDemoLogout : handleLogout}
          />
        )}
        </Suspense>
      </AppShell>

      {addOpen ? (
        <AddTransactionModal
          onClose={() => setAddOpen(false)}
          onSave={demoMode ? handleDemoAddTransaction : addTransaction}
        />
      ) : null}

      {profile && profile.welcomed === false ? (
        <WelcomeModal
          name={shellUser?.name}
          onGoBudgets={() => setPage('budgets')}
          onAddTransaction={() => setAddOpen(true)}
          onGoGoals={() => setPage('goals')}
          onDismiss={demoMode ? () => setProfile((p) => ({ ...p, welcomed: true })) : dismissWelcome}
        />
      ) : null}

      {notesOpen ? (
        <div className="fixed inset-0 z-40">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="Close notifications"
            onClick={() => setNotesOpen(false)}
          />
          <div className="absolute right-4 top-16 w-[min(100%-2rem,360px)] rounded-2xl border border-line bg-surface p-4 shadow-[0_16px_50px_rgba(0,0,0,0.35)]">
            <p className="text-sm font-semibold">Notifications</p>
            <p className="mt-3 text-sm text-muted">
              {reviewCount
                ? `${reviewCount} items need review on Reconciliation.`
                : 'No review items right now.'}
            </p>
            <Button
              className="mt-4"
              onClick={() => {
                setNotesOpen(false)
                setPage('reconciliation')
              }}
            >
              Open reconciliation
            </Button>
          </div>
        </div>
      ) : null}

      <Toast message={toast} onClose={() => setToast('')} />
    </>
  )
}

function Screen({ children }) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-canvas px-6 text-center text-ink">
      {children}
    </div>
  )
}
