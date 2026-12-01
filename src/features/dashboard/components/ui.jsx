import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'

/**
 * Dashboard-local primitives built ONLY from the project's Tailwind tokens (surface, line, shadow-card, primary…).
 * If your shared UI kit (components/ui) already has Card/Badge, swap these imports; the props are intentionally minimal.
 */
export function Card({ as: Tag = 'section', className = '', children, ...rest }) {
  return (
    <Tag className={`rounded-lg border border-line bg-surface shadow-card ${className}`} {...rest}>
      {children}
    </Tag>
  )
}

export function CardHeader({ title, subtitle, action, icon: Icon, id }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        {Icon && (
          <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-md bg-primary-soft text-primary-ink">
            <Icon className="size-[18px]" aria-hidden="true" />
          </span>
        )}
        <div className="min-w-0">
          <h2 id={id} className="text-h4 text-ink">{title}</h2>
          {subtitle && <p className="text-small text-muted">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  )
}

const TONES = {
  neutral: 'bg-sunken text-muted',
  primary: 'bg-primary-soft text-primary-ink',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  onDark: 'bg-white/15 text-white',
}

export function Badge({ tone = 'neutral', icon: Icon, children, className = '', title }) {
  return (
    <span title={title} className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-caption font-semibold ${TONES[tone]} ${className}`}>
      {Icon && <Icon className="size-3" aria-hidden="true" />}
      {children}
    </span>
  )
}

/** % change pill. `goodWhen` decides whether an increase is green (income) or red (expenses). */
export function DeltaBadge({ value, goodWhen = 'up', tone: forced, className = '' }) {
  if (value === null || value === undefined || !Number.isFinite(value)) return null
  const flat = Math.abs(value) < 0.5
  const up = value > 0
  const good = goodWhen === 'up' ? up : !up
  const tone = forced ?? (flat ? 'neutral' : good ? 'success' : 'danger')
  const Icon = flat ? Minus : up ? ArrowUpRight : ArrowDownRight
  return (
    <Badge tone={tone} icon={Icon} className={`num ${className}`}>
      {flat ? '0%' : `${up ? '+' : '−'}${Math.abs(value).toFixed(1)}%`}
    </Badge>
  )
}

/** NPR amount with a quieter currency prefix. */
export function Money({ value, className = '', prefixClass = '' }) {
  const v = Math.round(Math.abs(value || 0)).toLocaleString('en-IN')
  return (
    <span className={`num ${className}`}>
      {value < 0 && '−'}
      <span className={`mr-1 text-[0.55em] font-semibold uppercase tracking-wide opacity-70 ${prefixClass}`}>NPR</span>
      {v}
    </span>
  )
}

export function Skeleton({ className = '' }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-md bg-sunken ${className}`} />
}

export function EmptyState({ icon: Icon, title, children }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center">
      {Icon && (
        <span className="grid size-11 place-items-center rounded-full bg-sunken text-muted">
          <Icon className="size-5" aria-hidden="true" />
        </span>
      )}
      <p className="text-body font-semibold text-ink">{title}</p>
      {children && <p className="max-w-xs text-small text-muted">{children}</p>}
    </div>
  )
}
