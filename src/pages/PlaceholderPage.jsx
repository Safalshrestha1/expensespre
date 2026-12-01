import { Card } from '../components/ui'

export default function PlaceholderPage({ title, hint }) {
  return (
    <Card className="grid min-h-[320px] place-items-center p-10 text-center">
      <div className="max-w-sm">
        <h2 className="text-h3">{title}</h2>
        <p className="mt-2 text-body text-muted">{hint}</p>
      </div>
    </Card>
  )
}
