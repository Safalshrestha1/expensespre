import { Lightbulb } from 'lucide-react'
import { Badge, Card, CardHeader, EmptyState } from './ui'
import InsightCard from './InsightCard'

export default function FinancialInsights({ insights, rangeLabel }) {
  return (
    <Card className="p-5" aria-labelledby="insights-title">
      <CardHeader
        id="insights-title"
        icon={Lightbulb}
        title="Financial insights"
        subtitle={`Recommendations from your transactions · ${rangeLabel}`}
        action={<Badge tone="neutral" title="Calculated from your transactions with fixed rules, not by a machine-learning model">Rule-based</Badge>}
      />
      {insights.length === 0 ? (
        <EmptyState title="No recommendations yet">Add more transactions to this range and we will surface useful patterns.</EmptyState>
      ) : (
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {insights.map((i) => (
            <InsightCard key={i.id} insight={i} />
          ))}
        </div>
      )}
    </Card>
  )
}
