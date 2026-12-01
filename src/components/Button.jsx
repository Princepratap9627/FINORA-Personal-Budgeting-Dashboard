export default function Button({
  children,
  variant = 'primary',
  type = 'button',
  className = '',
  ...props
}) {
  const styles = {
    primary:
      'bg-accent text-canvas font-semibold shadow-sm hover:opacity-95 active:scale-[0.98] disabled:opacity-40',
    secondary:
      'bg-surface-2/80 text-ink border border-line/80 backdrop-blur-md hover:bg-surface-2 hover:border-line active:scale-[0.98] disabled:opacity-40',
    ghost:
      'bg-transparent text-muted hover:text-ink hover:bg-surface-2/60 active:scale-[0.98] disabled:opacity-40',
    danger:
      'bg-expense/15 text-expense border border-expense/20 hover:bg-expense/25 active:scale-[0.98] disabled:opacity-40',
  }

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all duration-150 ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
