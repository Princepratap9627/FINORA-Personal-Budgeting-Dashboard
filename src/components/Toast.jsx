export default function Toast({ message, onClose }) {
  if (!message) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 sm:bottom-8">
      <div
        role="status"
        className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-sm shadow-[0_12px_40px_rgba(0,0,0,0.35)]"
      >
        <span>{message}</span>
        <button type="button" onClick={onClose} className="text-muted hover:text-ink">
          Dismiss
        </button>
      </div>
    </div>
  )
}
