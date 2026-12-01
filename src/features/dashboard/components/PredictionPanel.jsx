import { useMemo } from 'react'
import { Minus, RefreshCw, Sparkles, TrendingDown, TrendingUp } from 'lucide-react'
import { Area, ComposedChart, CartesianGrid, Line, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Badge, Card, CardHeader, DeltaBadge, EmptyState, Money, Skeleton } from './ui'
import InsightCard from './InsightCard'
import { C, axis } from './chartTheme'
import { formatCompact, formatNPR, pctChange, spendingTrend } from '../lib/finance'
import { monthLabel } from '../lib/dates'
import { buildPredictionInsights } from '../lib/insights'

function ForecastTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload
  const isForecast = row.actual === undefined || row.band?.[0] !== row.band?.[1]
  return (
    <div className="rounded-md border border-line bg-surface px-3 py-2 text-small shadow-pop">
      <p className="mb-1 font-semibold text-ink">{monthLabel(row.key, { year: true })}</p>
      {row.actual !== undefined && (
        <p className="flex items-center gap-2 text-muted">
          <span className="size-2 rounded-full" style={{ background: C.primary }} /> Actual
          <span className="num ml-auto pl-4 font-semibold text-ink">{formatNPR(row.actual)}</span>
        </p>
      )}
      {isForecast && row.forecast !== undefined && (
        <>
          <p className="flex items-center gap-2 text-muted">
            <span className="size-2 rounded-full border-2" style={{ borderColor: C.primary }} /> Forecast
            <span className="num ml-auto pl-4 font-semibold text-ink">{formatNPR(row.forecast)}</span>
          </p>
          <p className="num mt-0.5 text-caption text-muted">
            Likely range {formatCompact(row.band[0])} – {formatCompact(row.band[1])}
          </p>
        </>
      )}
    </div>
  )
}

const TREND = {
  rising: { icon: TrendingUp, label: 'Rising', tone: 'text-warning bg-warning-soft' },
  falling: { icon: TrendingDown, label: 'Falling', tone: 'text-success bg-success-soft' },
  flat: { icon: Minus, label: 'Stable', tone: 'text-muted bg-sunken' },
}

function Stat({ label, children, footer }) {
  return (
    <div className="rounded-lg border border-line bg-canvas/60 p-4">
      <p className="text-caption font-semibold uppercase tracking-wide text-muted">{label}</p>
      <div className="mt-1">{children}</div>
      {footer && <div className="mt-1 text-caption text-muted">{footer}</div>}
    </div>
  )
}

export default function PredictionPanel({ prediction, history }) {
  const { status, data, error, refresh } = prediction
  const lastActual = history[history.length - 1]
  const next = data?.nextMonth
  const trend = useMemo(() => spendingTrend(history), [history])

  const chartData = useMemo(() => {
    if (!data) return []
    const actual = history.slice(-6).map((h, i, arr) => {
      const isLast = i === arr.length - 1
      return { key: h.key, label: h.label, actual: h.total, ...(isLast ? { forecast: h.total, band: [h.total, h.total] } : {}) }
    })
    return [...actual, ...data.points.map((p) => ({ key: p.key, label: p.label, forecast: p.amount, band: [p.lower, p.upper] }))]
  }, [data, history])

  const insights = useMemo(
    () => (data ? buildPredictionInsights({ prediction: data, history, lastActual }) : []),
    [data, history, lastActual],
  )

  const isApi = data?.source === 'api'
  const nextName = next ? monthLabel(next.key, { long: true, year: true }) : 'next month'
  const T = TREND[trend.direction]
  const TrendIcon = T.icon
  const lastActualName = lastActual ? monthLabel(lastActual.key, { long: true, year: true }) : ''

  return (
    <Card className="p-5 sm:p-6" aria-labelledby="pred-title">
      <CardHeader
        id="pred-title"
        icon={Sparkles}
        title="Expense prediction"
        subtitle={history.length ? `Forecast for ${nextName}, based on ${history.length} months of history` : 'Forecast for next month'}
        action={
          <div className="flex items-center gap-2">
            {data && (
              <Badge tone={isApi ? 'primary' : 'neutral'} title={isApi ? `Model: ${data.model?.name ?? 'unnamed'} ${data.model?.version ?? ''}` : 'Statistical baseline, not machine learning'}>
                {isApi ? 'ML model' : 'Baseline estimate'}
              </Badge>
            )}
            <button type="button" onClick={refresh} disabled={status === 'loading'} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 text-small font-semibold text-ink transition-colors hover:bg-sunken disabled:opacity-60">
              <RefreshCw className={`size-3.5 ${status === 'loading' ? 'animate-spin' : ''}`} aria-hidden="true" />
              Refresh
            </button>
          </div>
        }
      />

      {status === 'loading' && !data && (
        <div className="mt-5 grid gap-4 lg:grid-cols-3" aria-busy="true">
          <div className="space-y-3">
            <Skeleton className="h-28" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
          <Skeleton className="h-80 lg:col-span-2" />
        </div>
      )}

      {(status === 'insufficient' || status === 'error') && (
        <EmptyState icon={Sparkles} title={status === 'insufficient' ? 'Not enough history to forecast yet' : 'Could not generate a forecast'}>
          {error?.message}
        </EmptyState>
      )}

      {data && next && (
        <>
          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              <Stat
                label={`Predicted · ${monthLabel(next.key, { long: true })}`}
                footer={<span className="num">Likely range {formatNPR(next.lower)} – {formatNPR(next.upper)}</span>}
              >
                <Money value={next.amount} className="text-h1 text-primary-ink" prefixClass="text-muted" />
              </Stat>
              <Stat
                label={`Previous month · ${lastActual ? monthLabel(lastActual.key, { long: true }) : ''}`}
                footer={lastActual && <span>Actual spending in {lastActualName}</span>}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Money value={lastActual?.total ?? 0} className="text-h3 text-ink" prefixClass="text-muted" />
                  {lastActual && <DeltaBadge value={pctChange(next.amount, lastActual.total)} goodWhen="down" />}
                </div>
              </Stat>
              <Stat label="Spending trend" footer={<span>Average change over the last {Math.min(6, history.length)} months</span>}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-small font-bold ${T.tone}`}>
                    <TrendIcon className="size-4" aria-hidden="true" />
                    {T.label}
                  </span>
                  <span className="num text-small font-semibold text-ink">
                    {trend.slope >= 0 ? '+' : '−'}{formatNPR(Math.abs(trend.slope))} / month
                  </span>
                </div>
              </Stat>
            </div>

            <div className="min-w-0 lg:col-span-2">
              <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-caption text-muted">
                <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-5 rounded" style={{ background: C.primary }} />Actual</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-5 border-t-2 border-dashed" style={{ borderColor: C.primary }} />Forecast</span>
                <span className="inline-flex items-center gap-1.5"><span className="h-3 w-5 rounded-sm" style={{ background: 'rgb(var(--primary) / 0.15)' }} />Likely range</span>
              </div>
              <div className="h-72 w-full min-w-0 sm:h-80" role="img" aria-label="Line chart of actual monthly expenses followed by the forecast for the coming months">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke={C.line} strokeDasharray="3 3" />
                    <XAxis dataKey="label" {...axis} />
                    <YAxis
                      {...axis}
                      width={44}
                      tickFormatter={formatCompact}
                      domain={[(min) => Math.max(0, Math.floor((min * 0.85) / 5000) * 5000), (max) => Math.ceil((max * 1.05) / 5000) * 5000]}
                    />
                    <Tooltip content={<ForecastTooltip />} cursor={{ stroke: C.line }} />
                    <ReferenceArea x1={history[history.length - 1]?.label} x2={data.points[data.points.length - 1].label} fill="rgb(var(--primary) / 0.05)" strokeOpacity={0} />
                    <Area type="monotone" dataKey="band" name="_band" stroke="none" fill="rgb(var(--primary) / 0.15)" activeDot={false} isAnimationActive={false} />
                    <Line type="monotone" dataKey="actual" name="Actual" stroke={C.primary} strokeWidth={2.5} dot={{ r: 3, fill: C.primary, strokeWidth: 0 }} activeDot={{ r: 5 }} />
                    <Line type="monotone" dataKey="forecast" name="Forecast" stroke={C.primary} strokeWidth={2.5} strokeDasharray="6 5" dot={{ r: 4, fill: C.surface, stroke: C.primary, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <h3 className="text-h4 text-ink">Forecast insights</h3>
              <Badge tone={isApi ? 'primary' : 'neutral'} title={isApi ? 'Returned by the prediction API' : 'Computed from your history with fixed rules'}>
                {isApi ? 'AI-generated' : 'Rule-based'}
              </Badge>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {insights.map((i) => (
                <InsightCard key={i.id} insight={i} compact />
              ))}
            </div>
          </div>

          <p className="mt-5 border-t border-line pt-4 text-caption text-muted">
            {isApi
              ? `Forecast generated by ${data.model?.name ?? 'the prediction API'}${data.model?.version ? ` v${data.model.version}` : ''}.`
              : data.fallbackReason
                ? `The prediction API could not be reached (${data.fallbackReason}), so a simple statistical baseline is shown instead.`
                : 'This is a simple statistical baseline (recent average plus a damped trend), not a machine-learning prediction. It will be replaced automatically when the prediction API is connected.'}
          </p>
        </>
      )}
    </Card>
  )
}
