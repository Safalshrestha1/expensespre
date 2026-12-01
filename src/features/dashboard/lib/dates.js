export const pad = (n) => String(n).padStart(2, '0')
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const parseISO = (s) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export const monthKeyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
export const monthKeyShift = (key, n) => {
  const [y, m] = key.split('-').map(Number)
  return monthKeyOf(new Date(y, m - 1 + n, 1))
}
export const daysBetween = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 86400000)

const fmt = (opts) => (d) => d.toLocaleDateString('en-GB', opts)
export const fmtLong = fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
export const fmtDayMonth = fmt({ day: 'numeric', month: 'short' })
export const fmtDayMonthYear = fmt({ day: 'numeric', month: 'short', year: 'numeric' })

export function monthLabel(key, { year = false, long = false } = {}) {
  const [y, m] = key.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('en-GB', {
    month: long ? 'long' : 'short',
    ...(year ? { year: 'numeric' } : {}),
  })
}
