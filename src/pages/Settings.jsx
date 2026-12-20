import Button from '../components/Button.jsx'

export default function Settings({
  theme,
  onThemeChange,
  onExport,
  onExportCSV,
  onClear,
  onDeleteAccount,
  currentUser,
  onLogout,
}) {
  const name = currentUser?.name || 'User'
  const email = currentUser?.email || ''
  const phone = currentUser?.phone || 'Not set'

  return (
    <div className="space-y-6 max-w-3xl">
      <Section title="User Profile">
        <Row label="Name" value={name} />
        <Row label="Email" value={email} />
        <Row label="Phone" value={phone} />
      </Section>

      <Section title="Account">
        <p className="mb-3 text-xs text-muted">
          {currentUser?.isDemo ? (
            <>
              Exploring FINORA in <span className="font-semibold text-ink">Live Demo Mode</span> (local sample data).
            </>
          ) : (
            <>
              You are signed in as <span className="font-semibold text-ink">{name}</span> ({email}).
            </>
          )}
        </p>
        {onLogout ? (
          <div className="pt-2 border-t border-line/40">
            <Button variant="danger" onClick={onLogout} className="text-xs">
              {currentUser?.isDemo ? 'Exit Demo' : 'Log out'}
            </Button>
          </div>
        ) : null}
      </Section>

      <Section title="Appearance & Theme">
        <p className="mb-3 text-xs text-muted">Choose your preferred workspace color theme.</p>
        <div className="flex flex-wrap gap-2">
          {['dark', 'light', 'system'].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => onThemeChange(option)}
              className={`rounded-xl border px-4 py-2 text-xs font-semibold capitalize transition-all ${
                theme === option
                  ? 'border-accent/40 bg-accent-dim text-accent shadow-sm'
                  : 'border-line/80 bg-canvas text-muted hover:border-line hover:text-ink'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Currency & Preferences">
        <Row label="Display Currency" value="INR (₹)" />
        <Row label="Default Landing Page" value="Overview" />
        <Row label="Week Starts On" value="Monday" />
      </Section>

      <Section title="Workspace Data Controls">
        <p className="mb-4 text-xs text-muted leading-relaxed">
          FINORA operates 100% client-side. Export saves a complete JSON snapshot of your transactions, budgets, and goals to disk. Reset restores original sample bank feed data.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={onExport}>
            Export JSON
          </Button>
          {onExportCSV ? (
            <Button variant="secondary" onClick={onExportCSV}>
              Export CSV
            </Button>
          ) : null}
          <Button variant="danger" onClick={onClear}>
            Clear all data
          </Button>
          {onDeleteAccount && !currentUser?.isDemo ? (
            <Button variant="danger" onClick={onDeleteAccount}>
              Delete my account + data
            </Button>
          ) : null}
        </div>
      </Section>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-6">
      <h3 className="mb-4 text-sm font-bold text-ink">{title}</h3>
      {children}
    </section>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2 border-b border-line/40 last:border-0 text-xs">
      <span className="text-muted font-medium">{label}</span>
      <span className="font-bold text-ink">{value}</span>
    </div>
  )
}
