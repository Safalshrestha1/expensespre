import { useState } from 'react'
import { CalendarDays, Check, Plus, Target, Trash2, Trophy } from 'lucide-react'
import { Badge, Button, Card, Input, Modal } from '../components/ui'
import { apiRequest } from '../api'
import useApiCollection from '../hooks/useApiCollection'
import { useOutletContext } from 'react-router-dom'
import formatCurrency from '../utils/formatCurrency'

export default function Goals() {
  const { preferences } = useOutletContext()
  const formatNPR = (value) => formatCurrency(value, preferences?.currency)
  const { items: goals, loading, error, create, refresh, remove } = useApiCollection('/goals/')
  const [goalModalOpen, setGoalModalOpen] = useState(false)
  const [contributionGoal, setContributionGoal] = useState(null)
  const [goalForm, setGoalForm] = useState({ name: '', target: '', deadline: '' })
  const [contribution, setContribution] = useState('')
  const totalSaved = goals.reduce((sum, goal) => sum + Number(goal.current), 0)
  const totalTarget = goals.reduce((sum, goal) => sum + Number(goal.target), 0)
  const completed = goals.filter((goal) => Number(goal.current) >= Number(goal.target)).length

  const saveGoal = async (event) => {
    event.preventDefault()
    const target = Number(goalForm.target)
    if (!goalForm.name.trim() || !Number.isFinite(target) || target <= 0) return
    try {
      await create({ name: goalForm.name.trim(), target, due_date: goalForm.deadline || null })
      setGoalForm({ name: '', target: '', deadline: '' })
      setGoalModalOpen(false)
    } catch {
      return
    }
  }

  const addContribution = async (event) => {
    event.preventDefault()
    const amount = Number(contribution)
    if (!contributionGoal || !Number.isFinite(amount) || amount <= 0) return
    try {
      await apiRequest(`/goals/${contributionGoal.id}/contributions/`, { method: 'POST', body: { amount } })
      await refresh()
      setContribution('')
      setContributionGoal(null)
    } catch {
      return
    }
  }

  const deleteGoal = async (id) => {
    if (window.confirm('Delete this savings goal?')) {
      try {
        await remove(id)
      } catch {
        return
      }
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-small font-semibold text-primary-ink">Make it happen</p>
          <h2 className="text-h2">Savings goals</h2>
          <p className="mt-1 text-body text-muted">Turn the things you want into a plan you can track.</p>
        </div>
        <Button icon={Plus} onClick={() => setGoalModalOpen(true)}>New goal</Button>
      </header>

      {error && <p role="alert" className="rounded-md bg-danger-soft p-3 text-small text-danger">{error}</p>}

      <Card className="grid gap-5 p-5 sm:grid-cols-3 sm:items-center">
        <div>
          <p className="text-small font-medium text-muted">Saved toward goals</p>
          <p className="num mt-2 text-h3">{formatNPR(totalSaved)}</p>
        </div>
        <div>
          <p className="text-small font-medium text-muted">Combined target</p>
          <p className="num mt-2 text-h3">{formatNPR(totalTarget)}</p>
        </div>
        <div className="sm:border-l sm:border-line sm:pl-5">
          <Badge tone="success" dot>{completed} of {goals.length} goals completed</Badge>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-sunken">
            <div className="h-full rounded-full bg-success" style={{ width: `${totalTarget ? Math.min((totalSaved / totalTarget) * 100, 100) : 0}%` }} />
          </div>
        </div>
      </Card>

      {goals.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {goals.map((goal) => {
            const current = Number(goal.current)
            const target = Number(goal.target)
            const percent = target ? Math.min(Math.round((current / target) * 100), 100) : 0
            const isComplete = current >= target
            const deadline = goal.due_date
              ? new Date(`${goal.due_date}T00:00:00`).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })
              : 'No deadline'
            return (
              <Card key={goal.id} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-md ${isComplete ? 'bg-success-soft text-success' : 'bg-primary-soft text-primary-ink'}`}>
                      {isComplete ? <Trophy size={20} /> : <Target size={20} />}
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate text-h4">{goal.name}</h3>
                      <p className="mt-0.5 flex items-center gap-1 text-caption text-muted"><CalendarDays size={13} /> {deadline}</p>
                    </div>
                  </div>
                  {isComplete && <Badge tone="success"><Check size={13} /> Complete</Badge>}
                </div>
                <div className="mt-6 flex items-baseline justify-between gap-2">
                  <p className="num text-small font-bold">{formatNPR(current)} <span className="font-medium text-muted">saved</span></p>
                  <p className="num text-caption text-muted">Target {formatNPR(target)}</p>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-sunken">
                  <div className={`h-full rounded-full transition-all ${isComplete ? 'bg-success' : 'bg-primary'}`} style={{ width: `${percent}%` }} />
                </div>
                <div className="mt-2 flex justify-between text-caption text-muted">
                  <span>{percent}% complete</span>
                  <span>{formatNPR(Math.max(target - current, 0))} to go</span>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                  <Button variant="ghost" size="sm" icon={Trash2} onClick={() => deleteGoal(goal.id)}>Delete</Button>
                  <Button size="sm" icon={Plus} onClick={() => setContributionGoal(goal)}>Add savings</Button>
                </div>
              </Card>
            )
          })}
        </div>
      ) : loading ? (
        <Card className="p-6 text-center text-small text-muted">Loading savings goals…</Card>
      ) : (
        <Card className="grid place-items-center p-10 text-center">
          <div className="max-w-sm">
            <Target className="mx-auto text-muted" size={30} />
            <h3 className="mt-3 text-h4">Start with a goal</h3>
            <p className="mt-1 text-small text-muted">Choose something you’re saving for and set a target.</p>
            <Button className="mt-4" icon={Plus} onClick={() => setGoalModalOpen(true)}>Create a goal</Button>
          </div>
        </Card>
      )}

      <Modal open={goalModalOpen} onClose={() => setGoalModalOpen(false)} title="Create a savings goal" description="Give your goal a name, target, and optional deadline."
        footer={<><Button variant="ghost" onClick={() => setGoalModalOpen(false)}>Cancel</Button><Button type="submit" form="goal-form">Create goal</Button></>}>
        <form id="goal-form" onSubmit={saveGoal} className="space-y-4">
          {error && <p role="alert" className="rounded-md bg-danger-soft p-3 text-small text-danger">{error}</p>}
          <Input label="Goal name" required maxLength={60} value={goalForm.name} onChange={(event) => setGoalForm({ ...goalForm, name: event.target.value })} placeholder="e.g. Emergency fund" />
          <Input label={`Target amount (${preferences?.currency || 'NPR'})`} required type="number" min="1" step="1" value={goalForm.target} onChange={(event) => setGoalForm({ ...goalForm, target: event.target.value })} placeholder="e.g. 100000" />
          <Input label="Target date (optional)" type="date" value={goalForm.deadline} onChange={(event) => setGoalForm({ ...goalForm, deadline: event.target.value })} />
        </form>
      </Modal>

      <Modal open={Boolean(contributionGoal)} onClose={() => setContributionGoal(null)} title="Add savings" description={contributionGoal ? `Add money toward ${contributionGoal.name}.` : undefined}
        footer={<><Button variant="ghost" onClick={() => setContributionGoal(null)}>Cancel</Button><Button type="submit" form="contribution-form">Add savings</Button></>}>
        <form id="contribution-form" onSubmit={addContribution}>
          {error && <p role="alert" className="mb-4 rounded-md bg-danger-soft p-3 text-small text-danger">{error}</p>}
          <Input label={`Contribution amount (${preferences?.currency || 'NPR'})`} required type="number" min="1" step="1" value={contribution} onChange={(event) => setContribution(event.target.value)} placeholder="e.g. 5000" />
        </form>
      </Modal>
    </div>
  )
}
