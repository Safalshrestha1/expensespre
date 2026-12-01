import { CATEGORIES } from './categories'
import { toISO, parseISO, monthKeyOf, monthKeyShift, daysBetween, monthLabel, fmtDayMonthYear } from './dates'

/* ---------- formatting (NPR, Nepali lakh/crore digit grouping) ---------- */
export function formatNPR(n, { sign = false } = {}) {
  const v = Math.round(Math.abs(n || 0))
  const s = `NPR ${v.toLocaleString('en-IN')}`
  if (!sign || v === 0) return n < 0 ? `-${s}` : s
  return `${n < 0 ? '-' : '+'}${s}`
}
/** Short axis labels: 12k, 1.2L (lakh), 2.5Cr (crore). */
export function formatCompact(n) {
  const v = Math.abs(n || 0)
  const trim = (x) => String(Number(x.toFixed(1)))
  if (v >= 1e7) return `${trim(v / 1e7)}Cr`
  if (v >= 1e5) return `${trim(v / 1e5)}L`
  if (v >= 1e3) return `${trim(v / 1e3)}k`
  return String(Math.round(v))
}
export const pctChange = (cur, prev) => (prev > 0 ? ((cur - prev) / prev) * 100 : null)

/* ---------- date ranges ---------- */
export const RANGE_PRESETS = [
  { id: '1m', label: 'This month', monthsBack: 0 },
  { id: '3m', label: '3 months', monthsBack: 2 },
  { id: '6m', label: '6 months', monthsBack: 5 },
  { id: '12m', label: '12 months', monthsBack: 11 },
]

export const isValidCustomRange = (c) => Boolean(c?.start && c?.end && c.start <= c.end)

/** Preset => from the 1st of the (n-1)th previous month up to today. Custom => user dates when valid. */
export function resolveRange(preset, custom, today) {
  if (preset === 'custom' && isValidCustomRange(custom)) return { start: custom.start, end: custom.end }
  const p = RANGE_PRESETS.find((r) => r.id === preset) ?? RANGE_PRESETS[2]
  return { start: toISO(new Date(today.getFullYear(), today.getMonth() - p.monthsBack, 1)), end: toISO(today) }
}
export const rangeText = (r) => `${fmtDayMonthYear(parseISO(r.start))} – ${fmtDayMonthYear(parseISO(r.end))}`

/**
 * The comparison window for "vs previous period".
 * Presets pass `months` and get the same days shifted back whole months (so "this month so far" is compared with
 * the same days of last month and recurring bills line up). Custom ranges get the equal-length window just before.
 */
export function previousRange(range, months = null) {
  if (months) {
    const shift = (iso) => {
      const d = parseISO(iso)
      const target = new Date(d.getFullYear(), d.getMonth() - months, 1)
      const dim = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
      return toISO(new Date(target.getFullYear(), target.getMonth(), Math.min(d.getDate(), dim)))
    }
    return { start: shift(range.start), end: shift(range.end) }
  }
  const days = daysBetween(range.start, range.end) + 1
  const end = parseISO(range.start)
  end.setDate(end.getDate() - 1)
  const start = new Date(end)
  start.setDate(start.getDate() - (days - 1))
  return { start: toISO(start), end: toISO(end) }
}
/** Whole months covered by a preset (for previousRange), or null for custom ranges. */
export const presetMonths = (preset) => {
  const p = RANGE_PRESETS.find((r) => r.id === preset)
  return p ? p.monthsBack + 1 : null
}
export const inRange = (tx, r) => tx.date >= r.start && tx.date <= r.end

/* ---------- aggregates ---------- */
export function summarize(txs) {
  let income = 0
  let expenses = 0
  for (const t of txs) t.type === 'income' ? (income += t.amount) : (expenses += t.amount)
  const balance = income - expenses
  return { income, expenses, balance, savingsRate: income > 0 ? balance / income : null }
}

/** Monthly buckets when the range touches 2+ calendar months, otherwise daily buckets. */
export function buildSeries(txs, range) {
  const s = parseISO(range.start)
  const e = parseISO(range.end)
  const monthSpan = (e.getFullYear() - s.getFullYear()) * 12 + e.getMonth() - s.getMonth() + 1
  const monthly = monthSpan >= 2
  const buckets = new Map()
  if (monthly) {
    for (let k = monthKeyOf(s); k <= monthKeyOf(e); k = monthKeyShift(k, 1)) {
      buckets.set(k, { key: k, label: monthLabel(k), income: 0, expenses: 0 })
    }
  } else {
    for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
      buckets.set(toISO(d), { key: toISO(d), label: String(d.getDate()), income: 0, expenses: 0 })
    }
  }
  for (const t of txs) {
    const b = buckets.get(monthly ? t.date.slice(0, 7) : t.date)
    if (b) t.type === 'income' ? (b.income += t.amount) : (b.expenses += t.amount)
  }
  return { granularity: monthly ? 'month' : 'day', data: [...buckets.values()] }
}

export function categoryBreakdown(txs) {
  const totals = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]))
  for (const t of txs) if (t.type === 'expense' && t.category in totals) totals[t.category] += t.amount
  const total = Object.values(totals).reduce((a, b) => a + b, 0)
  return {
    total,
    items: CATEGORIES.map((c) => ({ ...c, amount: totals[c.id], share: total > 0 ? totals[c.id] / total : 0 })).sort(
      (a, b) => b.amount - a.amount,
    ),
  }
}

/* ---------- monthly history (input for forecasting) ---------- */
/** Completed calendar months only (the in-progress month is excluded), oldest first, gap-filled with zeros. */
export function completedMonthlyHistory(txs, today, maxMonths = 12) {
  const current = monthKeyOf(today)
  const map = new Map()
  for (const t of txs) {
    const k = t.date.slice(0, 7)
    if (k >= current) continue
    if (!map.has(k)) map.set(k, { key: k, income: 0, total: 0, byCategory: {} })
    const m = map.get(k)
    if (t.type === 'income') m.income += t.amount
    else {
      m.total += t.amount
      m.byCategory[t.category] = (m.byCategory[t.category] ?? 0) + t.amount
    }
  }
  if (!map.size) return []
  const keys = [...map.keys()].sort()
  const out = []
  for (let k = keys[0]; k <= monthKeyShift(current, -1); k = monthKeyShift(k, 1)) {
    out.push({ ...(map.get(k) ?? { key: k, income: 0, total: 0, byCategory: {} }), label: monthLabel(k) })
  }
  return out.slice(-maxMonths)
}

/** Least-squares slope of the last 6 monthly totals + a plain-language direction. */
export function spendingTrend(history) {
  const ys = history.slice(-6).map((h) => h.total)
  const n = ys.length
  if (n < 3) return { slope: 0, direction: 'flat', percentPerMonth: 0 }
  const xm = (n - 1) / 2
  const ym = ys.reduce((a, b) => a + b, 0) / n
  let num = 0
  let den = 0
  ys.forEach((y, i) => {
    num += (i - xm) * (y - ym)
    den += (i - xm) ** 2
  })
  const slope = den ? num / den : 0
  const percentPerMonth = ym ? (slope / ym) * 100 : 0
  const direction = percentPerMonth > 1.5 ? 'rising' : percentPerMonth < -1.5 ? 'falling' : 'flat'
  return { slope, direction, percentPerMonth }
}
