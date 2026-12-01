import { useState } from 'react'
import Button from '../components/Button.jsx'
import BudgetProgress from '../components/BudgetProgress.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Modal from '../components/Modal.jsx'
import { IconPlus } from '../components/Icons.jsx'
import { formatINR } from '../lib/money.js'

export default function Goals({ goals, onAddGoal }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [target, setTarget] = useState('')
  const [saved, setSaved] = useState('')

  function submit(event) {
    event.preventDefault()
    onAddGoal({
      id: `goal-${Date.now()}`,
      name: name.trim(),
      target: Number(target) || 0,
      saved: Number(saved) || 0,
    })
    setName('')
    setTarget('')
    setSaved('')
    setOpen(false)
  }

  const totalTarget = goals.reduce((sum, g) => sum + g.target, 0)
  const totalSaved = goals.reduce((sum, g) => sum + g.saved, 0)
  const overallPercent = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-ink">Savings Goals</h3>
          <p className="text-xs text-muted">Track progress towards key personal financial targets</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <IconPlus size={16} />
          Create goal
        </Button>
      </div>

      {goals.length ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-line bg-surface p-5 space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Total Target</p>
              <p className="text-2xl font-extrabold tracking-tight tabular text-ink">{formatINR(totalTarget)}</p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-5 space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Total Saved</p>
              <p className="text-2xl font-extrabold tracking-tight tabular text-income">{formatINR(totalSaved)}</p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-5 space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Overall Completion</p>
              <p className="text-2xl font-extrabold tracking-tight tabular text-accent">{overallPercent}%</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {goals.map((goal) => {
              const percent = goal.target ? Math.round((goal.saved / goal.target) * 100) : 0
              const remaining = Math.max(0, goal.target - goal.saved)
              return (
                <div key={goal.id} className="rounded-2xl border border-line bg-surface p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-ink">{goal.name}</h4>
                      <p className="mt-0.5 text-xs text-faint">
                        Target: <strong className="text-ink font-semibold tabular">{formatINR(goal.target)}</strong>
                      </p>
                    </div>
                    <span className="rounded-full bg-accent-dim border border-accent/20 px-2.5 py-0.5 text-xs font-bold text-accent tabular">
                      {percent}%
                    </span>
                  </div>
                  <div>
                    <div className="mb-2 flex items-baseline justify-between text-xs text-muted">
                      <span>Saved: <strong className="text-ink tabular">{formatINR(goal.saved)}</strong></span>
                      <span>Remaining: <strong className="text-ink tabular">{formatINR(remaining)}</strong></span>
                    </div>
                    <BudgetProgress spent={goal.saved} limit={goal.target} />
                  </div>
                </div>
              )
            })}
          </div>
        </>
      ) : (
        <EmptyState
          title="No savings goals created"
          body="Create a savings target to track progress locally in this workspace."
          action={
            <Button onClick={() => setOpen(true)}>
              <IconPlus size={16} />
              Create goal
            </Button>
          }
        />
      )}

      {open ? (
        <Modal title="Create Savings Goal" subtitle="Stored locally in this browser workspace." onClose={() => setOpen(false)}>
          <form onSubmit={submit} className="space-y-4">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted">Goal Name</span>
              <input
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-xl border border-line/80 bg-canvas px-3.5 py-2.5 text-xs text-ink outline-none focus:border-accent"
                placeholder="e.g. Laptop, Emergency Fund"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted">Target Amount (₹)</span>
              <input
                required
                type="number"
                min="1"
                value={target}
                onChange={(event) => setTarget(event.target.value)}
                className="w-full rounded-xl border border-line/80 bg-canvas px-3.5 py-2.5 text-xs text-ink outline-none focus:border-accent"
                placeholder="e.g. 50000"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted">Already Saved (₹)</span>
              <input
                type="number"
                min="0"
                value={saved}
                onChange={(event) => setSaved(event.target.value)}
                className="w-full rounded-xl border border-line/80 bg-canvas px-3.5 py-2.5 text-xs text-ink outline-none focus:border-accent"
                placeholder="e.g. 10000"
              />
            </label>
            <div className="flex justify-end gap-2 pt-2 border-t border-line/60">
              <Button variant="ghost" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save goal</Button>
            </div>
          </form>
        </Modal>
      ) : null}
    </div>
  )
}
