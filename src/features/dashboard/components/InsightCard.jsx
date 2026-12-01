import { AlertOctagon, AlertTriangle, CheckCircle2, Lightbulb } from 'lucide-react'

const TONE = {
  success: { icon: CheckCircle2, tile: 'bg-success-soft text-success' },
  warning: { icon: AlertTriangle, tile: 'bg-warning-soft text-warning' },
  danger: { icon: AlertOctagon, tile: 'bg-danger-soft text-danger' },
  info: { icon: Lightbulb, tile: 'bg-primary-soft text-primary-ink' },
}

export default function InsightCard({ insight, compact = false }) {
  const t = TONE[insight.tone] ?? TONE.info
  const Icon = t.icon
  return (
    <article className={`flex gap-3 rounded-lg border border-line bg-canvas/60 ${compact ? 'p-4' : 'bg-surface p-5 shadow-xs'}`}>
      <span className={`grid size-9 shrink-0 place-items-center rounded-md ${t.tile}`}>
        <Icon className="size-[18px]" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h3 className="text-small font-bold text-ink">{insight.title}</h3>
        <p className="mt-1 text-small text-muted">{insight.body}</p>
      </div>
    </article>
  )
}
