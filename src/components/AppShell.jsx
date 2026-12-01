import { useState } from 'react'
import {
  IconAnalytics,
  IconBell,
  IconBudgets,
  IconGoals,
  IconOverview,
  IconReconcile,
  IconRecurring,
  IconSettings,
  IconTransactions,
  IconMore,
} from './Icons.jsx'

export const NAV = [
  { id: 'overview', label: 'Overview', icon: IconOverview },
  { id: 'transactions', label: 'Transactions', icon: IconTransactions },
  { id: 'reconciliation', label: 'Reconciliation', icon: IconReconcile },
  { id: 'budgets', label: 'Budgets', icon: IconBudgets },
  { id: 'analytics', label: 'Analytics', icon: IconAnalytics },
  { id: 'goals', label: 'Goals', icon: IconGoals },
  { id: 'recurring', label: 'Recurring', icon: IconRecurring },
  { id: 'udhaar', label: 'Udhaar', icon: IconTransactions },
  { id: 'settings', label: 'Settings', icon: IconSettings },
]

const MOBILE_PRIMARY = ['overview', 'transactions', 'reconciliation', 'budgets']

export default function AppShell({
  page,
  onNavigate,
  title,
  subtitle,
  action,
  reviewCount,
  onOpenNotifications,
  currentUser,
  children,
}) {
  const [moreOpen, setMoreOpen] = useState(false)

  const displayName = currentUser?.name || 'FINORA User'
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="min-h-svh bg-canvas text-ink">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[250px] border-r border-line bg-surface/50 backdrop-blur-xl lg:flex lg:flex-col">
        <div className="px-6 py-6 border-b border-line/60">
          <div className="flex items-center gap-3">
            <BrandMark />
            <div>
              <p className="text-sm font-bold tracking-[0.2em] text-ink">FINORA</p>
              <p className="text-[11px] text-faint tracking-tight font-medium">Personal finance, made clear.</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Primary">
          {NAV.map((item) => (
            <NavButton
              key={item.id}
              item={item}
              active={page === item.id}
              onClick={() => onNavigate(item.id)}
            />
          ))}
        </nav>

        <div className="p-3 border-t border-line/60">
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs text-muted transition-colors hover:bg-surface-2 hover:text-ink ${
              page === 'settings' ? 'bg-surface-2 text-ink font-medium' : ''
            }`}
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-accent/15 text-[11px] font-semibold text-accent">
              {initials}
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="truncate font-medium text-ink text-xs">{displayName}</p>
              <p className="truncate text-[10px] text-faint">Personal Workspace</p>
            </div>
            <IconSettings size={15} />
          </button>
        </div>
      </aside>

      <div className="lg:pl-[250px]">
        <header className="sticky top-0 z-20 border-b border-line/80 bg-canvas/80 backdrop-blur-xl">
          <div className="mx-auto flex max-w-[1100px] items-center gap-4 px-4 py-3.5 sm:px-8">
            <div className="flex items-center gap-2.5 lg:hidden">
              <BrandMark small />
              <span className="text-sm font-bold tracking-[0.18em]">FINORA</span>
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-[1.4rem] font-semibold tracking-tight">{title}</h1>
              {subtitle ? (
                <p className="hidden truncate text-xs text-muted sm:block">{subtitle}</p>
              ) : null}
            </div>
            <div className="flex items-center gap-3">
              {action}
              <button
                type="button"
                onClick={onOpenNotifications}
                className="relative rounded-full border border-line/80 p-2 text-muted transition-colors hover:bg-surface-2 hover:text-ink"
                aria-label="Notifications"
              >
                <IconBell size={18} />
                {reviewCount > 0 ? (
                  <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-warning ring-2 ring-canvas" />
                ) : null}
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1100px] px-4 pb-28 pt-6 sm:px-8 sm:pt-8 lg:pb-12">
          <div className="animate-fade-up">{children}</div>
        </main>
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line/80 bg-canvas/90 px-3 py-2 backdrop-blur-xl lg:hidden"
        aria-label="Mobile"
      >
        <div className="grid grid-cols-5">
          {NAV.filter((item) => MOBILE_PRIMARY.includes(item.id)).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-medium transition-colors ${
                page === item.id ? 'text-accent' : 'text-muted'
              }`}
            >
              <item.icon size={18} />
              {item.label === 'Reconciliation' ? 'Reconcile' : item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className={`flex flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-medium transition-colors ${
              ['analytics', 'goals', 'recurring', 'settings'].includes(page)
                ? 'text-accent'
                : 'text-muted'
            }`}
          >
            <IconMore size={18} />
            More
          </button>
        </div>
      </nav>

      {moreOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            aria-label="Close menu"
            onClick={() => setMoreOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 rounded-t-3xl border border-line bg-surface p-5 pb-8 shadow-2xl">
            <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-faint">More Options</p>
            {NAV.filter((item) => !MOBILE_PRIMARY.includes(item.id)).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id)
                  setMoreOpen(false)
                }}
                className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-sm text-ink transition-colors hover:bg-surface-2"
              >
                <item.icon size={18} />
                {item.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

function BrandMark({ small = false }) {
  const size = small ? 26 : 32
  return (
    <div className="relative flex items-center justify-center">
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <rect width="32" height="32" rx="8" className="fill-accent/20" />
        <rect x="0.5" y="0.5" width="31" height="31" rx="7.5" stroke="currentColor" className="text-accent/50" />
        <path
          d="M9 22V10h7.2c2.4 0 4 1.35 4 3.45 0 2.05-1.55 3.4-4 3.4H12.2"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="text-ink"
        />
        <path d="M9 22h10.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-accent" />
      </svg>
    </div>
  )
}

function NavButton({ item, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
        active
          ? 'bg-surface-2/90 text-ink shadow-sm border border-line/60'
          : 'text-muted hover:bg-surface-2/50 hover:text-ink'
      }`}
    >
      {active ? (
        <span className="absolute left-1 top-2.5 bottom-2.5 w-1 rounded-full bg-accent" />
      ) : null}
      <span className={active ? 'text-accent' : 'text-muted'}>
        <item.icon size={18} />
      </span>
      {item.label}
    </button>
  )
}
