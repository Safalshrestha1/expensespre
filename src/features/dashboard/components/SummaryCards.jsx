import { Wallet, CreditCard, PiggyBank, Sparkles } from 'lucide-react'
import { Card, DeltaBadge, Money, Badge, Skeleton } from './ui'
import { pctChange } from '../lib/finance'

function StatCard({ icon: Icon, label, value, delta, goodWhen, caption }) {
  return (
    <Card className="p-5 transition-shadow duration-200 hover:shadow-pop">
      <div className="flex items-center justify-between">
        <span className="grid size-10 place-items-center rounded-md bg-primary-soft text-primary-ink">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <DeltaBadge value={delta} goodWhen={goodWhen} />
      </div>
      <p className="mt-4 text-small font-semibold text-muted">{label}</p>
      <Money value={value} className="mt-1 block text-h2 text-ink" prefixClass="text-muted" />
      <p className="mt-1 text-caption text-muted">{caption}</p>
    </Card>
  )
}

function PredictedCard({ prediction, nextMonthName, lastActual }) {
  const { status, data } = prediction
  const next = data?.nextMonth
  const delta = next && lastActual ? pctChange(next.amount, lastActual.total) : null
  return (
    <Card className="relative overflow-hidden border-transparent bg-gradient-to-br from-[#6d36ff] to-[#4a1fc9] p-5 text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-10 size-36 rounded-full bg-white/10 blur-2xl" />
      <div className="relative flex items-center justify-between">
        <span className="grid size-10 place-items-center rounded-md bg-white/15">
          <Sparkles className="size-5" aria-hidden="true" />
        </span>
        {data && (
          <Badge tone="onDark" title={data.source === 'api' ? 'From the prediction API' : 'Statistical baseline, not a machine-learning model'}>
            {data.source === 'api' ? 'ML forecast' : 'Baseline estimate'}
          </Badge>
        )}
      </div>
      <p className="relative mt-4 text-small font-semibold text-white/80">Predicted Expenses</p>
      {status === 'loading' && <Skeleton className="relative mt-2 h-8 w-40 !bg-white/20" />}
      {status === 'ready' && next && <Money value={next.amount} className="relative mt-1 block text-h2" prefixClass="text-white" />}
      {(status === 'insufficient' || status === 'error') && <p className="relative mt-1 text-h4">Not enough history yet</p>}
      <p className="relative mt-1 flex flex-wrap items-center gap-2 text-caption text-white/80">
        <span>{nextMonthName} forecast</span>
        {delta !== null && <span className="num">{delta >= 0 ? '▲' : '▼'} {Math.abs(delta).toFixed(1)}% vs last month</span>}
      </p>
    </Card>
  )
}

export default function SummaryCards({ summary, prevSummary, prediction, nextMonthName, lastActual, periodCaption }) {
  const rate = summary.savingsRate
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard icon={Wallet} label="Total Income" value={summary.income} delta={pctChange(summary.income, prevSummary.income)} goodWhen="up" caption={periodCaption} />
      <StatCard icon={CreditCard} label="Total Expenses" value={summary.expenses} delta={pctChange(summary.expenses, prevSummary.expenses)} goodWhen="down" caption={periodCaption} />
      <StatCard
        icon={PiggyBank}
        label="Available Balance"
        value={summary.balance}
        delta={prevSummary.balance > 0 ? pctChange(summary.balance, prevSummary.balance) : null}
        goodWhen="up"
        caption={rate === null ? 'No income in this period' : `${(rate * 100).toFixed(0)}% of income saved`}
      />
      <PredictedCard prediction={prediction} nextMonthName={nextMonthName} lastActual={lastActual} />
    </div>
  )
}
