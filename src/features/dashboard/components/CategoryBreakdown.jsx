import { PieChart as PieIcon } from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { Card, CardHeader, DeltaBadge, EmptyState } from './ui'
import { C, ChartTooltip } from './chartTheme'
import { formatNPR, pctChange } from '../lib/finance'

export default function CategoryBreakdown({ breakdown, prevBreakdown, rangeLabel }) {
  const { items, total } = breakdown
  const prev = Object.fromEntries(prevBreakdown.items.map((c) => [c.id, c.amount]))
  const slices = items.filter((c) => c.amount > 0)

  return (
    <Card className="p-5" aria-labelledby="cat-title">
      <CardHeader id="cat-title" icon={PieIcon} title="Expense categories" subtitle={`Where your money went · ${rangeLabel}`} />
      {total === 0 ? (
        <EmptyState title="No expenses in this range" />
      ) : (
        <div className="mt-5 grid items-center gap-6 md:grid-cols-[13rem_1fr]">
          <div className="relative mx-auto size-52 w-full max-w-[13rem]" role="img" aria-label="Donut chart of spending by category">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip content={<ChartTooltip />} />
                <Pie data={slices} dataKey="amount" nameKey="label" innerRadius="66%" outerRadius="96%" paddingAngle={2} stroke={C.surface} strokeWidth={2} startAngle={90} endAngle={-270}>
                  {slices.map((c) => (
                    <Cell key={c.id} fill={c.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
              <div>
                <p className="text-caption font-semibold text-muted">Total spent</p>
                <p className="num text-h3 text-ink">{formatNPR(total).replace('NPR ', '')}</p>
                <p className="text-caption text-muted">NPR</p>
              </div>
            </div>
          </div>

          <ul className="space-y-3.5">
            {items.map((c) => {
              const Icon = c.icon
              return (
                <li key={c.id}>
                  <div className="flex items-center gap-3">
                    <span className="grid size-8 shrink-0 place-items-center rounded-md" style={{ background: `${c.color}1F`, color: c.color }}>
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-small font-semibold text-ink">{c.label}</span>
                    <DeltaBadge value={pctChange(c.amount, prev[c.id] ?? 0)} goodWhen="down" className="hidden sm:inline-flex" />
                    <span className="num w-24 text-right text-small font-semibold text-ink">{formatNPR(c.amount)}</span>
                    <span className="num w-10 text-right text-caption text-muted">{(c.share * 100).toFixed(0)}%</span>
                  </div>
                  <div className="ml-11 mt-1.5 h-1.5 overflow-hidden rounded-full bg-sunken" aria-hidden="true">
                    <div className="h-full rounded-full transition-[width] duration-500 ease-out" style={{ width: `${c.share * 100}%`, background: c.color }} />
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </Card>
  )
}
