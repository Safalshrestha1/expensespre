import { useEffect, useMemo, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import {
  ArrowDownRight,
  ArrowRight,
  CalendarDays,
  Lightbulb,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Badge, Card } from '../components/ui'
import { apiRequest } from '../api'
import useApiCollection from '../hooks/useApiCollection'
import { completedMonthlyHistory } from '../features/dashboard/lib/finance'
import { monthKeyOf, monthKeyShift, monthLabel } from '../features/dashboard/lib/dates'
import formatCurrency from '../utils/formatCurrency'

export default function Prediction() {
  const { preferences } = useOutletContext()
  const formatNPR = (value) => formatCurrency(value, preferences?.currency)
  const { items: transactions, loading: transactionsLoading, error: transactionsError } = useApiCollection('/transactions/')
  const currentMonth = monthKeyOf(new Date())
  const nextMonth = monthKeyShift(currentMonth, 1)
  const history = useMemo(() => completedMonthlyHistory(
    transactions.map((item) => ({
      ...item,
      name: item.title,
      type: item.type.toLowerCase(),
      amount: Number(item.amount),
    })),
    new Date(`${currentMonth}-01T00:00:00`),
  ), [transactions, currentMonth])
  const [forecast, setForecast] = useState(null)
  const [forecastLoading, setForecastLoading] = useState(false)
  const [forecastError, setForecastError] = useState('')

  useEffect(() => {
    if (transactionsLoading) return undefined
    if (transactionsError) {
      setForecast(null)
      setForecastError('')
      return undefined
    }
    if (history.length < 3) {
      setForecast(null)
      setForecastError('')
      return undefined
    }

    const controller = new AbortController()
    setForecastLoading(true)
    setForecastError('')
    apiRequest('/predictions/expenses/', {
      method: 'POST',
      signal: controller.signal,
      body: {
        currency: preferences?.currency || 'NPR',
        start_month: currentMonth,
        horizon: 3,
        history: history.map((item) => ({
          month: item.key,
          total_expenses: item.total,
          income: item.income,
          by_category: item.byCategory,
        })),
      },
    })
      .then(setForecast)
      .catch((error) => {
        if (error.name !== 'AbortError') setForecastError(error.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setForecastLoading(false)
      })
    return () => controller.abort()
  }, [currentMonth, history, preferences?.currency, transactionsError, transactionsLoading])

  const predictions = forecast?.predictions || []
  const nextForecast = predictions.find((point) => point.month === nextMonth)
  const previousMonth = history[history.length - 1]
  const change = nextForecast && previousMonth
    ? Number(nextForecast.amount) - Number(previousMonth.total)
    : 0
  const changePercent = previousMonth?.total
    ? (change / Number(previousMonth.total)) * 100
    : 0
  const categories = (forecast?.category_predictions || []).map((item) => ({
    name: item.category,
    current: Number(previousMonth?.byCategory?.[item.category] || 0),
    forecast: Number(item.amount),
  }))
  const topCategory = categories[0]
  const chartData = [
    ...history.slice(-6).map((item) => ({ month: item.label, actual: item.total })),
    ...predictions.map((item) => ({ month: monthLabel(item.month), forecast: item.amount })),
  ]

  return (
    <div className="space-y-6">
      <header>
        <p className="mb-1 text-small font-semibold text-primary-ink">Forecast</p>
        <h2 className="text-h2">Expense prediction</h2>
        <p className="mt-1 text-body text-muted">A statistical baseline forecast calculated from your saved transaction history.</p>
      </header>

      {transactionsError && <p role="alert" className="rounded-md bg-danger-soft p-3 text-small text-danger">{transactionsError}</p>}
      {forecastError && <p role="alert" className="rounded-md bg-danger-soft p-3 text-small text-danger">{forecastError}</p>}

      {nextForecast ? (
        <Card className="relative overflow-hidden bg-sidebar p-6 text-white sm:p-8">
          <div className="absolute -right-14 -top-20 h-64 w-64 rounded-full bg-primary/30 blur-3xl" aria-hidden />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <div className="flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-md bg-primary/25 text-accent"><Sparkles size={18} /></span>
                <Badge tone="primary" dot>Statistical estimate</Badge>
              </div>
              <p className="mt-5 text-small font-medium text-white/60">Projected expenses for {monthLabel(nextForecast.month)}</p>
              <p className="num mt-1 text-[2.4rem] font-extrabold leading-tight sm:text-[3rem]">{formatNPR(nextForecast.amount)}</p>
              <p className="mt-3 flex items-center gap-1.5 text-small text-white/65">
                {change <= 0 ? <ArrowDownRight size={16} className="text-success" /> : <TrendingUp size={16} className="text-warning" />}
                <span className={`font-bold ${change <= 0 ? 'text-success' : 'text-warning'}`}>
                  {change > 0 ? '+' : ''}{changePercent.toFixed(1)}%
                </span>
                compared with {previousMonth?.label || 'last completed month'}
              </p>
            </div>
            <div className="flex gap-3 lg:flex-col">
              <div className="min-w-32 rounded-md border border-white/10 bg-white/[0.06] p-4">
                <p className="text-caption text-white/50">Estimated range</p>
                <p className="num mt-1 text-small font-bold">{formatNPR(nextForecast.lower)}–{formatNPR(nextForecast.upper)}</p>
              </div>
              <div className="min-w-32 rounded-md border border-white/10 bg-white/[0.06] p-4">
                <p className="text-caption text-white/50">History used</p>
                <p className="mt-1 text-small font-bold">{Math.min(history.length, 6)} completed months</p>
              </div>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="p-6">
          {transactionsLoading || forecastLoading ? (
            <p className="text-small text-muted">Calculating a forecast from your account history…</p>
          ) : (
            <>
              <h3 className="text-h4">More history needed</h3>
              <p className="mt-1 text-small leading-6 text-muted">
                Add transactions covering at least three completed calendar months to generate a forecast. The estimate uses your recent totals and is not machine learning or financial advice.
              </p>
              <Link to="/transactions" className="mt-4 inline-flex items-center gap-2 text-small font-bold text-primary-ink hover:underline">
                Add transactions <ArrowRight size={15} />
              </Link>
            </>
          )}
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,.8fr)]">
        <Card className="min-w-0 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-h4">Spending outlook</h3>
              <p className="mt-0.5 text-small text-muted">Completed monthly actuals and the API forecast</p>
            </div>
            <div className="flex items-center gap-4 text-caption font-semibold">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" />Actual</span>
              <span className="flex items-center gap-1.5 text-muted"><span className="h-2 w-2 rounded-full bg-warning" />Forecast</span>
            </div>
          </div>
          <div className="mt-5 h-72">
            {chartData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid stroke="#e7e3dc" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#6c6c80', fontSize: 12 }} dy={8} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6c6c80', fontSize: 12 }} tickFormatter={(value) => `${value / 1000}k`} />
                  <ChartTooltip formatter={(value) => [formatNPR(value), 'Spending']} contentStyle={{ borderRadius: 8, borderColor: '#e7e3dc', fontSize: 12 }} />
                  {previousMonth && <ReferenceLine x={previousMonth.label} stroke="#a8a6b1" strokeDasharray="4 4" />}
                  <Line type="monotone" dataKey="actual" stroke="#6d36ff" strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 5 }} connectNulls={false} />
                  <Line type="monotone" dataKey="forecast" stroke="#c9840a" strokeWidth={3} strokeDasharray="6 5" dot={{ r: 4 }} activeDot={{ r: 6 }} connectNulls />
                </LineChart>
              </ResponsiveContainer>
            ) : <div className="grid h-full place-items-center text-small text-muted">Completed monthly history will appear here.</div>}
          </div>
          <p className="mt-2 text-caption text-muted">Forecast output is generated by the configured Python backend baseline model.</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-warning-soft text-warning"><Lightbulb size={18} /></span>
            <div>
              <h3 className="text-h4">Category outlook</h3>
              <p className="text-caption text-muted">Based on recent completed months</p>
            </div>
          </div>
          {topCategory ? (
            <>
              <p className="mt-5 text-body font-semibold">{topCategory.name} is your largest recent category.</p>
              <p className="mt-2 text-small leading-6 text-muted">
                Its next-month baseline is {formatNPR(topCategory.forecast)}. Use this estimate as a planning guide, not a spending limit.
              </p>
              <div className="mt-5 rounded-md bg-sunken p-4">
                <div className="flex items-center justify-between text-small">
                  <span className="text-muted">Recent actual</span>
                  <span className="num font-bold">{formatNPR(topCategory.current)}</span>
                </div>
              </div>
            </>
          ) : <p className="mt-5 text-small text-muted">Category estimates will appear when expense history is available.</p>}
          <Link to="/transactions" className="mt-5 inline-flex items-center gap-2 text-small font-bold text-primary-ink hover:underline">
            Review transactions <ArrowRight size={15} />
          </Link>
        </Card>
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div>
            <h3 className="text-h4">Forecast by category</h3>
            <p className="mt-0.5 text-small text-muted">Recent monthly average compared with the latest completed month</p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-caption text-muted"><CalendarDays size={14} /> {nextForecast ? monthLabel(nextForecast.month) : 'Next month'}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left">
            <thead className="border-y border-line bg-sunken/60 text-caption uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Category</th>
                <th className="px-5 py-3 font-semibold">Latest actual</th>
                <th className="px-5 py-3 font-semibold">Forecast</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {categories.map((item) => (
                <tr key={item.name} className="text-small">
                  <td className="px-5 py-3.5 font-semibold">{item.name}</td>
                  <td className="num px-5 py-3.5 text-muted">{formatNPR(item.current)}</td>
                  <td className="num px-5 py-3.5 font-bold">{formatNPR(item.forecast)}</td>
                </tr>
              ))}
              {!categories.length && <tr><td colSpan="3" className="px-5 py-5 text-center text-small text-muted">No category forecast is available yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
