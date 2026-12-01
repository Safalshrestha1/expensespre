import { formatNPR } from '../lib/finance'

/** Chart colors resolve to the app's CSS variables, so charts follow light/dark automatically. */
export const C = {
  primary: 'rgb(var(--primary))',
  success: 'rgb(var(--success))',
  danger: 'rgb(var(--danger))',
  muted: 'rgb(var(--muted))',
  line: 'rgb(var(--line))',
  surface: 'rgb(var(--surface))',
}
export const axis = { tickLine: false, axisLine: false, tick: { fill: C.muted, fontSize: 12 } }

export function ChartTooltip({ active, payload, label, title }) {
  if (!active || !payload?.length) return null
  const rows = payload.filter((p) => typeof p.value === 'number' && !String(p.name).startsWith('_'))
  if (!rows.length) return null
  return (
    <div className="rounded-md border border-line bg-surface px-3 py-2 text-small shadow-pop">
      <p className="mb-1 font-semibold text-ink">{title ?? label ?? payload[0]?.name}</p>
      {rows.map((r) => (
        <p key={r.dataKey} className="flex items-center gap-2 text-muted">
          <span className="size-2 rounded-full" style={{ background: r.payload?.color ?? r.color ?? r.stroke ?? r.fill }} />
          <span>{r.name}</span>
          <span className="num ml-auto pl-3 font-semibold text-ink">{formatNPR(r.value)}</span>
        </p>
      ))}
    </div>
  )
}
