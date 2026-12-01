import { CalendarRange } from 'lucide-react'
import { RANGE_PRESETS } from '../lib/finance'

const btn = (active) =>
  `rounded-md px-3 py-1.5 text-small font-semibold transition-colors duration-150 ${
    active ? 'bg-surface text-ink shadow-xs' : 'text-muted hover:text-ink'
  }`

const dateInput =
  'h-9 rounded-md border border-line bg-surface px-2.5 text-small text-ink num focus-visible:outline-primary'

export default function DateRangeFilter({ preset, onPreset, custom, onCustom, maxDate, error }) {
  return (
    <div className="flex flex-col items-start gap-2 lg:items-end">
      <div role="group" aria-label="Date range" className="inline-flex flex-wrap rounded-lg bg-sunken p-1">
        {RANGE_PRESETS.map((p) => (
          <button key={p.id} type="button" aria-pressed={preset === p.id} onClick={() => onPreset(p.id)} className={btn(preset === p.id)}>
            {p.label}
          </button>
        ))}
        <button type="button" aria-pressed={preset === 'custom'} onClick={() => onPreset('custom')} className={`${btn(preset === 'custom')} inline-flex items-center gap-1.5`}>
          <CalendarRange className="size-3.5" aria-hidden="true" />
          Custom
        </button>
      </div>

      {preset === 'custom' && (
        <div className="flex flex-wrap items-center gap-2 animate-fade">
          <label className="flex items-center gap-2 text-small text-muted">
            From
            <input type="date" aria-label="Start date" className={dateInput} value={custom.start} max={custom.end || maxDate} onChange={(e) => onCustom({ ...custom, start: e.target.value })} />
          </label>
          <label className="flex items-center gap-2 text-small text-muted">
            To
            <input type="date" aria-label="End date" className={dateInput} value={custom.end} min={custom.start} max={maxDate} onChange={(e) => onCustom({ ...custom, end: e.target.value })} />
          </label>
        </div>
      )}
      {error && (
        <p role="alert" className="text-caption font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
