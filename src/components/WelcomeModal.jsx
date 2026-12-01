import Button from './Button.jsx'
import Modal from './Modal.jsx'

export default function WelcomeModal({ name, onGoBudgets, onAddTransaction, onGoGoals, onDismiss }) {
  return (
    <Modal
      title={`Welcome, ${name || 'there'}`}
      subtitle="Your FINORA workspace is ready. Here are 3 quick steps to get started:"
      onClose={onDismiss}
    >
      <div className="space-y-3 text-xs">
        <button
          type="button"
          onClick={() => {
            onDismiss()
            onGoBudgets()
          }}
          className="flex w-full items-center justify-between rounded-xl border border-line bg-surface-2/60 p-3.5 text-left transition-colors hover:border-accent/40 hover:bg-surface-2"
        >
          <div>
            <p className="font-semibold text-ink">1. Set your monthly budget</p>
            <p className="mt-0.5 text-muted">Define your monthly spending limit in INR.</p>
          </div>
          <span className="text-accent font-semibold">Set →</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onDismiss()
            onAddTransaction()
          }}
          className="flex w-full items-center justify-between rounded-xl border border-line bg-surface-2/60 p-3.5 text-left transition-colors hover:border-accent/40 hover:bg-surface-2"
        >
          <div>
            <p className="font-semibold text-ink">2. Add your first transaction</p>
            <p className="mt-0.5 text-muted">Log an expense manually or scan a receipt.</p>
          </div>
          <span className="text-accent font-semibold">Add →</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onDismiss()
            onGoGoals()
          }}
          className="flex w-full items-center justify-between rounded-xl border border-line bg-surface-2/60 p-3.5 text-left transition-colors hover:border-accent/40 hover:bg-surface-2"
        >
          <div>
            <p className="font-semibold text-ink">3. Optionally add a savings goal</p>
            <p className="mt-0.5 text-muted">Track targets like an emergency fund or laptop.</p>
          </div>
          <span className="text-accent font-semibold">Add →</span>
        </button>
      </div>

      <div className="mt-5 flex justify-end">
        <Button variant="ghost" onClick={onDismiss}>
          Skip for now
        </Button>
      </div>
    </Modal>
  )
}
