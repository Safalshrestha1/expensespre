import { useMemo } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronRight,
  Plus,
  TrendingUp,
  WalletCards,
  ReceiptText,
  PiggyBank,
  ShoppingBasket,
  Utensils,
  Car,
  Home,
  HeartPulse,
  MoreHorizontal,
} from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip as ChartTooltip, XAxis, YAxis } from 'recharts'
import { Badge, Button, Card } from '../components/ui'
import { dateRanges } from '../data/mock'
import useApiCollection from '../hooks/useApiCollection'
import formatCurrency from '../utils/formatCurrency'

const categoryIcons = {
  food: Utensils,
  'food & dining': Utensils,
  shopping: ShoppingBasket,
  transportation: Car,
  transport: Car,
  bills: Home,
  'home & bills': Home,
  healthcare: HeartPulse,
}
const toIsoDate = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export default function Dashboard() {
  const { range, profile, preferences } = useOutletContext()
  const formatNPR = (value) => formatCurrency(value, preferences?.currency)
  const { items: transactions, loading, error } = useApiCollection('/transactions/')
  const rangeLabel = dateRanges.find((item) => item.id === range)?.label.toLowerCase() || 'this month'
  const { startDate, endDate, monthCount } = useMemo(() => {
    const end = new Date()
    end.setHours(0, 0, 0, 0)
    const start = new Date(end)
    if (range === 'month') start.setDate(1)
    else if (range === '30d') start.setDate(start.getDate() - 29)
    else if (range === '90d') start.setDate(start.getDate() - 89)
    else start.setMonth(0, 1)
    const months = (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth() + 1
    return { startDate: toIsoDate(start), endDate: toIsoDate(end), monthCount: months }
  }, [range])
  const selectedTransactions = transactions.filter((item) => item.date >= startDate && item.date <= endDate)
  const income = selectedTransactions
    .filter((item) => item.type === 'Income')
    .reduce((sum, item) => sum + Number(item.amount), 0)
  const expenses = selectedTransactions
    .filter((item) => item.type === 'Expense')
    .reduce((sum, item) => sum + Number(item.amount), 0)
  const saved = income - expenses

  const cashFlow = useMemo(() => {
    const end = new Date(`${endDate}T00:00:00`)
    const buckets = []
    for (let offset = monthCount - 1; offset >= 0; offset -= 1) {
      const month = new Date(end.getFullYear(), end.getMonth() - offset, 1)
      const key = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`
      buckets.push({
        key,
        month: month.toLocaleDateString('en', { month: 'short' }),
        income: 0,
        expense: 0,
      })
    }
    const byMonth = new Map(buckets.map((bucket) => [bucket.key, bucket]))
    selectedTransactions.forEach((item) => {
      const bucket = byMonth.get(item.date.slice(0, 7))
      if (!bucket) return
      if (item.type === 'Income') bucket.income += Number(item.amount)
      else bucket.expense += Number(item.amount)
    })
    return buckets
  }, [endDate, monthCount, selectedTransactions])

  const spendingCategories = useMemo(() => {
    const totals = new Map()
    selectedTransactions
      .filter((item) => item.type === 'Expense')
      .forEach((item) => totals.set(item.category, (totals.get(item.category) || 0) + Number(item.amount)))
    return [...totals.entries()]
      .map(([name, amount]) => ({ name, amount, percent: expenses ? Math.round((amount / expenses) * 100) : 0 }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5)
  }, [expenses, selectedTransactions])

  const stats = [
    { label: 'Total income', value: income, delta: 'Money received', icon: TrendingUp, tone: 'primary' },
    { label: 'Total spent', value: expenses, delta: 'Money spent', icon: ReceiptText, tone: 'danger' },
    { label: 'Net savings', value: saved, delta: 'Income minus expenses', icon: PiggyBank, tone: 'success' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-small font-semibold text-primary-ink">Overview</p>
          <h2 className="text-h2">Good to see you, {profile.name.split(/\s+/)[0]}</h2>
          <p className="mt-1 text-body text-muted">Here is how your money moved {rangeLabel}.</p>
        </div>
        <Link to="/transactions"><Button icon={Plus}>Add transaction</Button></Link>
      </div>

      {error && <p role="alert" className="rounded-md bg-danger-soft p-3 text-small text-danger">{error}</p>}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="relative overflow-hidden bg-sidebar p-5 text-white">
          <div className="absolute -right-12 -top-16 h-44 w-44 rounded-full bg-primary/30 blur-2xl" aria-hidden />
          <div className="relative">
            <div className="flex items-center justify-between">
              <p className="text-small font-semibold text-white/65">Net balance</p>
              <Badge tone={saved >= 0 ? 'success' : 'danger'} dot>{saved >= 0 ? 'Positive' : 'Negative'}</Badge>
            </div>
            <p className="num mt-5 text-[2rem] font-extrabold leading-none">{loading ? 'Loading…' : formatNPR(saved)}</p>
            <div className="mt-5 flex items-center gap-2 text-small">
              <span className={`grid h-7 w-7 place-items-center rounded-full ${saved >= 0 ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'}`}>
                {saved >= 0 ? <ArrowDownRight size={16} /> : <ArrowUpRight size={16} />}
              </span>
              <span className="text-white/55">{rangeLabel}</span>
            </div>
          </div>
        </Card>

        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label} className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-small font-medium text-muted">{stat.label}</p>
                  <p className="num mt-3 text-h3">{loading ? 'Loading…' : formatNPR(stat.value)}</p>
                </div>
                <span className={`grid h-10 w-10 place-items-center rounded-md ${
                  stat.tone === 'primary' ? 'bg-primary-soft text-primary-ink'
                    : stat.tone === 'success' ? 'bg-success-soft text-success'
                    : 'bg-danger-soft text-danger'
                }`}>
                  <Icon size={19} />
                </span>
              </div>
              <p className="mt-4 text-small font-medium text-muted">{stat.delta}</p>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(280px,.7fr)]">
        <Card className="min-w-0 p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-h4">Cash flow</h3>
              <p className="mt-0.5 text-small text-muted">Income and expenses over {rangeLabel}</p>
            </div>
            <div className="flex items-center gap-4 text-caption font-semibold">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" />Income</span>
              <span className="flex items-center gap-1.5 text-muted"><span className="h-2 w-2 rounded-full bg-danger" />Expense</span>
            </div>
          </div>
          <div className="mt-5 h-72 w-full">
            {cashFlow.some((item) => item.income || item.expense) ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={cashFlow} margin={{ top: 8, right: 4, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="dashboardIncomeFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6d36ff" stopOpacity={0.22} />
                      <stop offset="100%" stopColor="#6d36ff" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#e7e3dc" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#6c6c80', fontSize: 12 }} dy={8} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6c6c80', fontSize: 12 }} tickFormatter={(value) => `${value / 1000}k`} />
                  <ChartTooltip formatter={(value) => [formatNPR(value)]} contentStyle={{ borderRadius: 8, borderColor: '#e7e3dc', fontSize: 12 }} />
                  <Area type="monotone" dataKey="income" stroke="#6d36ff" strokeWidth={3} fill="url(#dashboardIncomeFill)" />
                  <Area type="monotone" dataKey="expense" stroke="#e05555" strokeWidth={2} fill="transparent" strokeDasharray="5 5" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="grid h-full place-items-center text-small text-muted">Add transactions to see your cash flow.</div>
            )}
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between px-5 pt-5">
            <div>
              <h3 className="text-h4">Spending</h3>
              <p className="mt-0.5 text-small text-muted">By category · {rangeLabel}</p>
            </div>
            <Link to="/analytics" className="grid h-8 w-8 place-items-center rounded-md text-muted transition hover:bg-sunken hover:text-ink" aria-label="View analytics">
              <MoreHorizontal size={18} />
            </Link>
          </div>
          <div className="px-5 pb-5 pt-3">
            {spendingCategories.length ? spendingCategories.map((category) => {
              const Icon = categoryIcons[category.name.toLowerCase()] || ReceiptText
              return (
                <div key={category.name} className="py-2.5">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-sunken text-muted"><Icon size={17} /></span>
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between gap-2">
                        <p className="truncate text-small font-semibold">{category.name}</p>
                        <p className="num shrink-0 text-caption font-bold">{formatNPR(category.amount)}</p>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sunken">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${category.percent}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              )
            }) : <p className="py-6 text-center text-small text-muted">Your category breakdown will appear after you add expenses.</p>}
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between px-5 py-4">
          <div>
            <h3 className="text-h4">Recent transactions</h3>
            <p className="mt-0.5 text-small text-muted">Latest activity across your account</p>
          </div>
          <Link to="/transactions" className="flex items-center gap-1 text-small font-semibold text-primary-ink hover:underline">
            View all <ChevronRight size={15} />
          </Link>
        </div>
        <div className="border-t border-line">
          {transactions.slice(0, 4).map((transaction) => {
            const Icon = categoryIcons[transaction.category.toLowerCase()] || WalletCards
            const amount = Number(transaction.amount)
            const isIncome = transaction.type === 'Income'
            return (
              <div key={transaction.id} className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-sunken/60">
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-md ${isIncome ? 'bg-success-soft text-success' : 'bg-primary-soft text-primary-ink'}`}>
                  <Icon size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-small font-bold">{transaction.title}</p>
                  <p className="mt-0.5 text-caption text-muted">
                    {transaction.category} · {new Date(`${transaction.date}T00:00:00`).toLocaleDateString(preferences?.date_format || 'en-GB')}
                  </p>
                </div>
                <p className={`num shrink-0 text-small font-bold ${isIncome ? 'text-success' : 'text-ink'}`}>
                  {isIncome ? '+' : '-'}{formatNPR(amount)}
                </p>
              </div>
            )
          })}
          {!loading && transactions.length === 0 && (
            <p className="px-5 py-8 text-center text-small text-muted">No transactions yet. Add your first transaction to see it here.</p>
          )}
        </div>
      </Card>
    </div>
  )
}
