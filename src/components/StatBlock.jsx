export default function StatBlock({ label, value, hint, tone = 'ink', className = '' }) {
  const tones = {
    ink: 'text-ink',
    income: 'text-income',
    expense: 'text-expense',
    warning: 'text-warning',
    muted: 'text-muted',
  }

  return (
    <div className={`space-y-1 ${className}`}>
      <p className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</p>
      <p className={`text-2xl font-bold tracking-tight tabular ${tones[tone]}`}>
        {value}
      </p>
      {hint ? <p className="text-xs text-faint leading-relaxed">{hint}</p> : null}
    </div>
  )
}
