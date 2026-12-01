import { fmtLong } from '../lib/dates'
import { formatNPR } from '../lib/finance'

/** Greeting, today's date and a one-line overview of the current month (independent of the range filter). */
export default function WelcomeSection({ today, name, month, children }) {
  const { income, expenses, monthName } = month
  const used = income > 0 ? Math.round((expenses / income) * 100) : null
  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        <p className="text-small font-semibold text-primary-ink">{fmtLong(today)}</p>
        <h1 className="mt-1 text-h2 text-ink sm:text-h1">Welcome back{name ? `, ${name}` : ''}</h1>
        <p className="mt-2 max-w-2xl text-body text-muted">
          So far in {monthName} you have spent <span className="num font-semibold text-ink">{formatNPR(expenses)}</span>
          {used !== null && (
            <>
              , about <span className="num font-semibold text-ink">{used}%</span> of the{' '}
              <span className="num font-semibold text-ink">{formatNPR(income)}</span> you have earned
            </>
          )}
          . Your forecast and recommendations are below.
        </p>
      </div>
      {children}
    </div>
  )
}
