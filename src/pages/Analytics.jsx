import { useMemo } from 'react'
import { useOutletContext } from 'react-router-dom'
import {
  ArrowDownRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  CircleDollarSign,
  PiggyBank,
  ReceiptText,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card } from '../components/ui'
import { dateRanges } from '../data/mock'
import useApiResource from '../hooks/useApiResource'
import formatCurrency from '../utils/formatCurrency'

const categoryColors = ['#6d36ff', '#c9840a', '#464a80', '#0e9f6e', '#e05555', '#9a99a8']
const toIsoDate = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

function MetricCard({ label, value, note, icon: Icon, tone, direction }) {
  const down = direction === 'down'
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-small font-medium text-muted">{label}</p>
          <p className="num mt-3 text-h3">{value}</p>
        </div>
        <span className={`grid h-10 w-10 place-items-center rounded-md ${tone}`}>
          <Icon size={19} />
        </span>
      </div>
      <p className={`mt-4 flex items-center gap-1 text-small font-semibold ${down ? 'text-success' : 'text-primary-ink'}`}>
        {down ? <ArrowDownRight size={15} /> : <ArrowUpRight size={15} />}
        <span>{note}</span>
      </p>
    </Card>
  )
}

export default function Analytics() {
  const { range, preferences } = useOutletContext()
  const formatNPR = (value) => formatCurrency(value, preferences?.currency)
  const rangeLabel = dateRanges.find((item) => item.id === range)?.label.toLowerCase() || 'this month'
  const { startDate, endDate } = useMemo(() => {
    const end = new Date()
    end.setHours(0, 0, 0, 0)
    const start = new Date(end)
    if (range === 'month') start.setDate(1)
    else if (range === 'year') start.setMonth(0, 1)
    else start.setDate(start.getDate() - (range === '30d' ? 29 : 89))
    return { startDate: toIsoDate(start), endDate: toIsoDate(end) }
  }, [range])
  const endpoint = useMemo(
    () => `/analytics/summary/?start_date=${startDate}&end_date=${endDate}`,
    [startDate, endDate],
  )
  const { data: summary, loading, error } = useApiResource(endpoint)
  const totals = summary?.totals || { income: 0, expenses: 0, net_savings: 0, savings_rate: 0 }
  const monthlyData = (summary?.monthly || []).map((item) => ({
    ...item,
    monthLabel: new Date(`${item.month}-01T00:00:00`).toLocaleDateString('en', { month: 'short', year: '2-digit' }),
  }))
  const categoryData = (summary?.categories || []).map((item, index) => ({
    ...item,
    color: categoryColors[index % categoryColors.length],
  }))
  const saved = Number(totals.net_savings)
  const savingsRate = Number(totals.savings_rate)
  const averageSpend = monthlyData.length
    ? Number(totals.expenses) / monthlyData.length
    : 0

  return (
    <div className="space-y-6">
      <header>
        <p className="mb-1 text-small font-semibold text-primary-ink">Your money, in focus</p>
        <h2 className="text-h2">Analytics</h2>
        <p className="mt-1 text-body text-muted">Income, spending, and saving trends for {rangeLabel}.</p>
      </header>

      {error && <p role="alert" className="rounded-md bg-danger-soft p-3 text-small text-danger">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Income" value={loading ? 'Loading…' : formatNPR(totals.income)} note="Across selected period" icon={CircleDollarSign} tone="bg-success-soft text-success" />
        <MetricCard label="Expenses" value={loading ? 'Loading…' : formatNPR(totals.expenses)} note="Across selected period" icon={ReceiptText} tone="bg-danger-soft text-danger" direction="down" />
        <MetricCard label="Net savings" value={loading ? 'Loading…' : formatNPR(saved)} note={`${savingsRate}% of income saved`} icon={PiggyBank} tone="bg-primary-soft text-primary-ink" />
        <MetricCard label="Monthly average spend" value={loading ? 'Loading…' : formatNPR(averageSpend)} note={`${monthlyData.length} ${monthlyData.length === 1 ? 'month' : 'months'} in range`} icon={ChartNoAxesCombined} tone="bg-warning-soft text-warning" direction="down" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(300px,.8fr)]">
        <Card className="min-w-0 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-h4">Income vs. expenses</h3>
              <p className="mt-0.5 text-small text-muted">Monthly comparison for the selected period</p>
            </div>
            <div className="flex items-center gap-4 text-caption font-semibold">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" />Income</span>
              <span className="flex items-center gap-1.5 text-muted"><span className="h-2 w-2 rounded-full bg-danger" />Expenses</span>
            </div>
          </div>
          <div className="mt-5 h-72">
            {monthlyData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} barGap={6} margin={{ top: 8, right: 4, left: -16, bottom: 0 }}>
                  <CartesianGrid stroke="#e7e3dc" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="monthLabel" axisLine={false} tickLine={false} tick={{ fill: '#6c6c80', fontSize: 12 }} dy={8} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6c6c80', fontSize: 12 }} tickFormatter={(value) => `${value / 1000}k`} />
                  <ChartTooltip formatter={(value) => [formatNPR(value)]} contentStyle={{ borderRadius: 8, borderColor: '#e7e3dc', fontSize: 12 }} />
                  <Bar dataKey="income" name="Income" fill="#6d36ff" radius={[4, 4, 0, 0]} maxBarSize={34} />
                  <Bar dataKey="expense" name="Expenses" fill="#e05555" radius={[4, 4, 0, 0]} maxBarSize={34} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="grid h-full place-items-center text-small text-muted">Add transactions to see your income and expense trends.</div>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <div>
            <h3 className="text-h4">Spending by category</h3>
            <p className="mt-0.5 text-small text-muted">{rangeLabel} · {formatNPR(totals.expenses)} total</p>
          </div>
          <div className="mt-3 h-48">
            {categoryData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryData} dataKey="amount" nameKey="category" innerRadius={55} outerRadius={82} paddingAngle={3} stroke="none">
                    {categoryData.map((item) => <Cell key={item.category} fill={item.color} />)}
                  </Pie>
                  <ChartTooltip formatter={(value) => [formatNPR(value)]} contentStyle={{ borderRadius: 8, borderColor: '#e7e3dc', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="grid h-full place-items-center text-small text-muted">No expenses in this range.</div>}
          </div>
          <div className="mt-2 space-y-3">
            {categoryData.map((category) => (
              <div key={category.category} className="flex items-center gap-2.5 text-small">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: category.color }} />
                <span className="min-w-0 flex-1 truncate text-muted">{category.category}</span>
                <span className="num font-semibold">{formatNPR(category.amount)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-success-soft text-success"><PiggyBank size={19} /></span>
          <div>
            <h3 className="text-h4">You kept {savingsRate}% of income</h3>
            <p className="mt-1 max-w-2xl text-small leading-5 text-muted">
              Across {rangeLabel}, income exceeded expenses by {formatNPR(saved)}. Trends are calculated from your account transactions.
            </p>
          </div>
        </div>
        <div className="min-w-36">
          <div className="flex justify-between text-caption text-muted"><span>Savings rate</span><span className="num font-bold text-success">{savingsRate}%</span></div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-sunken">
            <div className="h-full rounded-full bg-success" style={{ width: `${Math.min(Math.max(savingsRate, 0), 100)}%` }} />
          </div>
        </div>
      </Card>
      <p className="text-caption text-muted">This report reflects transactions saved to your account.</p>
    </div>
  )
}
