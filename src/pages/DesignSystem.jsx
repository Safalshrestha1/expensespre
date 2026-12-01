import { useState } from 'react'
import { Plus, Mail } from 'lucide-react'
import { Badge, Button, Card, CardHeader, Divider, Input, Modal, SearchField, Select, Tooltip } from '../components/ui'

const swatches = [
  ['Primary', 'bg-primary'], ['Secondary', 'bg-secondary'], ['Canvas', 'bg-canvas border border-line'],
  ['Surface', 'bg-surface border border-line'], ['Sidebar', 'bg-sidebar'], ['Ink', 'bg-ink'],
  ['Muted', 'bg-muted'], ['Line', 'bg-line'], ['Success', 'bg-success'], ['Warning', 'bg-warning'], ['Danger', 'bg-danger'],
]

function Block({ title, children }) {
  return (
    <Card>
      <CardHeader title={title} />
      <div className="p-5">{children}</div>
    </Card>
  )
}

export default function DesignSystem() {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('food')
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-h2">Design system</h2>
        <p className="mt-1 text-body text-muted">Tokens and components shared across ExpenseFlow.</p>
      </div>

      <Block title="Colour">
        <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {swatches.map(([n, cls]) => (
            <div key={n}><div className={`h-14 rounded-md ${cls}`} /><p className="mt-2 text-small font-semibold">{n}</p></div>
          ))}
        </div>
      </Block>

      <Block title="Typography">
        <div className="space-y-3">
          <p className="text-display">Display 48</p>
          <p className="text-h1">Heading 1 · 34</p>
          <p className="text-h2">Heading 2 · 26</p>
          <p className="text-h3">Heading 3 · 20</p>
          <p className="text-h4">Heading 4 · 17</p>
          <p className="text-body">Body · 15 / 24. Spend less than you earn and let the forecast do the worrying.</p>
          <p className="text-small text-muted">Small · 13 / 20, secondary text</p>
          <p className="text-caption text-muted">Caption · 12 / 18</p>
        </div>
      </Block>

      <div className="grid gap-6 lg:grid-cols-2">
        <Block title="Buttons">
          <div className="flex flex-wrap items-center gap-3">
            <Button icon={Plus}>Add expense</Button>
            <Button variant="secondary">Export</Button>
            <Button variant="ghost">Cancel</Button>
            <Button variant="danger">Delete</Button>
            <Button size="sm">Small</Button>
            <Button size="lg">Large</Button>
            <Tooltip content="Icon button tooltip"><Button variant="secondary" iconOnly icon={Mail} aria-label="Mail" /></Tooltip>
          </div>
        </Block>
        <Block title="Badges">
          <div className="flex flex-wrap gap-2">
            <Badge>Neutral</Badge><Badge tone="primary" dot>Predicted</Badge><Badge tone="success" dot>Under budget</Badge>
            <Badge tone="warning" dot>Near limit</Badge><Badge tone="danger" dot>Over budget</Badge>
          </div>
        </Block>
        <Block title="Form controls">
          <div className="space-y-4">
            <Input label="Merchant" placeholder="e.g. Bhat-Bhateni" hint="We’ll match it to a category." />
            <Input label="Amount" defaultValue="-" error="Enter an amount greater than zero." />
            <Select label="Category" value={cat} onChange={setCat}
              options={[{ id: 'food', label: 'Food & dining' }, { id: 'transport', label: 'Transport' }, { id: 'rent', label: 'Rent & utilities' }]} />
            <SearchField value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Search" />
          </div>
        </Block>
        <Block title="Dividers and modal">
          <p className="text-small text-muted">Content above</p>
          <Divider className="my-4" />
          <p className="text-small text-muted">Content below</p>
          <Button className="mt-5" variant="secondary" onClick={() => setOpen(true)}>Open modal</Button>
        </Block>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Delete this budget?"
        description="Past transactions stay untouched. Only the monthly limit is removed."
        footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Keep budget</Button><Button variant="danger" onClick={() => setOpen(false)}>Delete budget</Button></>}>
        <p className="text-body text-muted">You can create a new limit for this category at any time.</p>
      </Modal>
    </div>
  )
}
