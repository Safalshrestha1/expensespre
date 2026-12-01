import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { AlertTriangle, ArrowRight, Pencil, Plus, Trash2, Wallet } from 'lucide-react'
import { Badge, Button, Card, Input, Modal } from '../components/ui'
import useApiCollection from '../hooks/useApiCollection'
import formatCurrency from '../utils/formatCurrency'

const categories = ['Food & Dining', 'Transportation', 'Shopping', 'Bills & Utilities', 'Healthcare', 'Education', 'Other']

export default function Budgets() {
  const { preferences } = useOutletContext()
  const formatNPR = (value) => formatCurrency(value, preferences?.currency)
  const { items: budgets, loading, error, create, update, remove } = useApiCollection('/budgets/')
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const emptyForm = { category: categories[0], limit: '' }
  const [form, setForm] = useState(emptyForm)
  const totalLimit = budgets.reduce((sum, budget) => sum + Number(budget.limit), 0)
  const totalSpent = budgets.reduce((sum, budget) => sum + Number(budget.spent), 0)
  const exceededCount = budgets.filter((budget) => Number(budget.spent) > Number(budget.limit)).length

  const openNewBudget = () => {
    setEditingId(null)
    setForm(emptyForm)
    setOpen(true)
  }

  const editBudget = (budget) => {
    setEditingId(budget.id)
    setForm({ category: budget.category, limit: String(budget.limit) })
    setOpen(true)
  }

  const saveBudget = async (event) => {
    event.preventDefault()
    const limit = Number(form.limit)
    if (!form.category || !Number.isFinite(limit) || limit <= 0) return

    try {
      if (editingId !== null) {
        await update(editingId, { category: form.category, limit })
      } else {
        await create({ category: form.category, limit })
      }
    } catch {
      return
    }
    setOpen(false)
  }

  const deleteBudget = async (id) => {
    if (window.confirm('Delete this budget?')) {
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
          <p className="mb-1 text-small font-semibold text-primary-ink">Plan ahead</p>
          <h2 className="text-h2">Budgets</h2>
          <p className="mt-1 text-body text-muted">Set category limits and keep your spending on track.</p>
        </div>
        <Button icon={Plus} onClick={openNewBudget}>Create budget</Button>
      </header>

      {error && <p role="alert" className="rounded-md bg-danger-soft p-3 text-small text-danger">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-small font-medium text-muted">Total budgeted</p>
          <p className="num mt-3 text-h3">{formatNPR(totalLimit)}</p>
          <p className="mt-2 text-caption text-muted">Across {budgets.length} categories</p>
        </Card>
        <Card className="p-5">
          <p className="text-small font-medium text-muted">Spent so far</p>
          <p className="num mt-3 text-h3">{formatNPR(totalSpent)}</p>
          <p className="mt-2 text-caption text-muted">{totalLimit ? `${Math.round((totalSpent / totalLimit) * 100)}%` : '0%'} of total budget</p>
        </Card>
        <Card className="p-5">
          <p className="text-small font-medium text-muted">Remaining</p>
          <p className={`num mt-3 text-h3 ${totalLimit - totalSpent < 0 ? 'text-danger' : ''}`}>{formatNPR(Math.abs(totalLimit - totalSpent))}</p>
          <p className="mt-2 text-caption text-muted">{totalLimit - totalSpent < 0 ? 'Over budget' : 'Available this month'}</p>
        </Card>
      </div>

      {exceededCount > 0 && (
        <div className="flex items-start gap-3 rounded-lg border border-warning/30 bg-warning-soft p-4 text-warning">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <p className="text-small"><span className="font-bold">{exceededCount} budget{exceededCount === 1 ? '' : 's'} exceeded.</span> Review category activity and adjust limits if needed.</p>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {budgets.map((budget) => {
          const spent = Number(budget.spent)
          const limit = Number(budget.limit)
          const ratio = limit ? spent / limit : 0
          const percent = Math.round(ratio * 100)
          const tone = ratio >= 1 ? 'danger' : ratio >= 0.8 ? 'warning' : 'success'
          const barTone = tone === 'danger' ? 'bg-danger' : tone === 'warning' ? 'bg-warning' : 'bg-success'
          return (
            <Card key={budget.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-primary-soft text-primary-ink"><Wallet size={19} /></span>
                  <div className="min-w-0">
                    <h3 className="truncate text-h4">{budget.category}</h3>
                    <p className="mt-0.5 text-caption text-muted">Monthly spending limit</p>
                  </div>
                </div>
                <Badge tone={tone} dot>{percent}% used</Badge>
              </div>
              <div className="mt-5 flex items-baseline justify-between gap-2">
                <p className="num text-small font-bold">{formatNPR(spent)} <span className="font-medium text-muted">spent</span></p>
                <p className="num text-caption text-muted">of {formatNPR(limit)}</p>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-sunken">
                <div className={`h-full rounded-full transition-all ${barTone}`} style={{ width: `${Math.min(percent, 100)}%` }} />
              </div>
              <div className="mt-4 flex items-center justify-between">
                <p className={`text-caption ${ratio >= 1 ? 'font-semibold text-danger' : 'text-muted'}`}>
                  {ratio >= 1 ? `${formatNPR(spent - limit)} over limit` : `${formatNPR(limit - spent)} left`}
                </p>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" icon={Pencil} onClick={() => editBudget(budget)} aria-label={`Edit ${budget.category} budget`} />
                  <Button variant="ghost" size="sm" icon={Trash2} onClick={() => deleteBudget(budget.id)} aria-label={`Delete ${budget.category} budget`} />
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      {loading && <Card className="p-6 text-center text-small text-muted">Loading budgets…</Card>}
      {!loading && budgets.length === 0 && (
        <Card className="grid place-items-center p-10 text-center">
          <div className="max-w-sm">
            <Wallet className="mx-auto text-muted" size={30} />
            <h3 className="mt-3 text-h4">No budgets yet</h3>
            <p className="mt-1 text-small text-muted">Create a category budget to start tracking your spending.</p>
            <Button className="mt-4" icon={Plus} onClick={openNewBudget}>Create your first budget</Button>
          </div>
        </Card>
      )}

      <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h3 className="text-h4">Need a closer look?</h3>
          <p className="mt-1 text-small text-muted">Review your latest transactions to see where your money is going.</p>
        </div>
        <Link to="/transactions" className="inline-flex items-center gap-1 text-small font-bold text-primary-ink hover:underline">
          View transactions <ArrowRight size={15} />
        </Link>
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editingId !== null ? 'Edit budget' : 'Create a budget'}
        description="Choose a category and set its monthly spending limit."
        footer={(
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" form="budget-form">{editingId !== null ? 'Save changes' : 'Create budget'}</Button>
          </>
        )}
      >
        <form id="budget-form" onSubmit={saveBudget} className="space-y-4">
          {error && <p role="alert" className="rounded-md bg-danger-soft p-3 text-small text-danger">{error}</p>}
          <div>
            <label htmlFor="budget-category" className="mb-1.5 block text-small font-semibold">Category</label>
            <select id="budget-category" required value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}
              className="h-10 w-full rounded-md border border-line bg-surface px-3 text-small focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15">
              {categories.map((category) => <option key={category}>{category}</option>)}
            </select>
          </div>
          <Input label={`Monthly limit (${preferences?.currency || 'NPR'})`} type="number" min="1" step="1" required value={form.limit}
            onChange={(event) => setForm({ ...form, limit: event.target.value })} placeholder="e.g. 25000" />
        </form>
      </Modal>
    </div>
  )
}
