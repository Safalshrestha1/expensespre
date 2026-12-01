import { Link } from 'react-router-dom'
import { ArrowDownLeft, ArrowRight, ArrowUpRight, ReceiptText } from 'lucide-react'
import { Card, CardHeader, EmptyState } from './ui'
import { CATEGORY_BY_ID } from '../lib/categories'
import { fmtDayMonth, parseISO } from '../lib/dates'
import { formatNPR } from '../lib/finance'

export default function RecentTransactions({ transactions, limit = 7 }) {
  const rows = transactions.slice(0, limit)
  return (
    <Card className="flex flex-col p-5" aria-labelledby="recent-title">
      <CardHeader
        id="recent-title"
        icon={ReceiptText}
        title="Recent transactions"
        subtitle="Latest activity in this range"
        action={
          <Link to="/transactions" className="inline-flex items-center gap-1 rounded-md text-small font-semibold text-primary-ink hover:underline">
            View all <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        }
      />
      {rows.length === 0 ? (
        <EmptyState title="No transactions in this range" />
      ) : (
        <ul className="mt-3 divide-y divide-line">
          {rows.map((t) => {
            const cat = CATEGORY_BY_ID[t.category]
            const income = t.type === 'income'
            const Icon = cat.icon
            return (
              <li key={t.id} className="flex items-center gap-3 py-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-md" style={{ background: `${cat.color}1F`, color: cat.color }}>
                  <Icon className="size-[18px]" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-small font-semibold text-ink">{t.name}</p>
                  <p className="truncate text-caption text-muted">
                    {cat.label} · {fmtDayMonth(parseISO(t.date))}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`num text-small font-bold ${income ? 'text-success' : 'text-ink'}`}>{formatNPR(income ? t.amount : -t.amount, { sign: true })}</span>
                  <span
                    className={`grid size-6 place-items-center rounded-full ${income ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger'}`}
                    title={income ? 'Income' : 'Expense'}
                  >
                    {income ? <ArrowDownLeft className="size-3.5" aria-label="Income" /> : <ArrowUpRight className="size-3.5" aria-label="Expense" />}
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
