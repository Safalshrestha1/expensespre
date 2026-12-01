import { LineChart as LineIcon, BarChart3 } from 'lucide-react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card, CardHeader, EmptyState } from './ui'
import { C, axis, ChartTooltip } from './chartTheme'
import { formatCompact, formatNPR } from '../lib/finance'

const grid = <CartesianGrid vertical={false} stroke={C.line} strokeDasharray="3 3" />
const yAxis = <YAxis {...axis} width={44} tickFormatter={formatCompact} />

export default function ExpenseOverview({ series, rangeLabel }) {
  const { data, granularity } = series
  const empty = data.every((d) => d.expenses === 0 && d.income === 0)
  const unit = granularity === 'month' ? 'monthly' : 'daily'
  const total = data.reduce((s, d) => s + d.expenses, 0)
  const peak = data.reduce((m, d) => (d.expenses > m.expenses ? d : m), data[0])

  return (
    <div className="grid gap-4 lg:grid-cols-2" aria-label="Expense overview">
      <Card className="p-5">
        <CardHeader icon={LineIcon} title={`${granularity === 'month' ? 'Monthly' : 'Daily'} expenses`} subtitle={rangeLabel} />
        {empty ? (
          <EmptyState title="No transactions in this range">Pick a wider date range to see your spending trend.</EmptyState>
        ) : (
          <>
            <p className="mt-4 text-small text-muted">
              Peak {granularity === 'month' ? 'month' : 'day'}: <span className="font-semibold text-ink">{peak.label}</span> at{' '}
              <span className="num font-semibold text-ink">{formatNPR(peak.expenses)}</span>
              {granularity === 'month' && data.length > 1 && (
                <>
                  {' '}· average <span className="num font-semibold text-ink">{formatNPR(total / data.length)}</span>
                </>
              )}
            </p>
            <div className="mt-3 h-64 w-full min-w-0" role="img" aria-label={`Line chart of ${unit} expenses`}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="expFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" style={{ stopColor: C.primary, stopOpacity: 0.28 }} />
                      <stop offset="100%" style={{ stopColor: C.primary, stopOpacity: 0 }} />
                    </linearGradient>
                  </defs>
                  {grid}
                  <XAxis dataKey="label" {...axis} interval="preserveStartEnd" minTickGap={granularity === 'day' ? 18 : 8} />
                  {yAxis}
                  <Tooltip content={<ChartTooltip />} cursor={{ stroke: C.line }} />
                  <Area type="monotone" dataKey="expenses" name="Expenses" stroke={C.primary} strokeWidth={2.5} fill="url(#expFill)" dot={granularity === 'month' ? { r: 3, fill: C.primary, strokeWidth: 0 } : false} activeDot={{ r: 5 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </Card>

      <Card className="p-5">
        <CardHeader icon={BarChart3} title="Income vs expenses" subtitle={rangeLabel} />
        {empty ? (
          <EmptyState title="Nothing to compare yet">Income and expenses will appear side by side here.</EmptyState>
        ) : (
          <div className="mt-4 h-[19.5rem] w-full min-w-0" role="img" aria-label={`Bar chart comparing ${unit} income and expenses`}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barGap={3}>
                {grid}
                <XAxis dataKey="label" {...axis} interval="preserveStartEnd" minTickGap={granularity === 'day' ? 18 : 8} />
                {yAxis}
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgb(var(--sunken))', opacity: 0.6 }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: 'rgb(var(--muted))' }} />
                <Bar dataKey="income" name="Income" fill={C.success} radius={[4, 4, 0, 0]} maxBarSize={granularity === 'month' ? 28 : 10} />
                <Bar dataKey="expenses" name="Expenses" fill={C.primary} radius={[4, 4, 0, 0]} maxBarSize={granularity === 'month' ? 28 : 10} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
    </div>
  )
}
