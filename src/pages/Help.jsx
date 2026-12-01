import { useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { LifeBuoy, Mail, MessageCircle, Search } from 'lucide-react'
import { Button, Card, Input } from '../components/ui'
import { apiRequest } from '../api'

const faqs = [
  { question: 'How do I add a transaction?', answer: 'Open Transactions and choose Add Transaction. Enter the title, amount, category, date, and payment method, then save.' },
  { question: 'How are expense predictions calculated?', answer: 'The Python backend uses a statistical baseline based on at least three completed months of your transaction history. It is a planning estimate, not financial advice.' },
  { question: 'Can I change my monthly budget?', answer: 'Yes. Open Budgets, use the edit action on a category, and save the updated limit. Your changes are saved to your account.' },
  { question: 'How do I export my transactions?', answer: 'Open Transactions and choose Export to download the currently filtered list as a CSV file.' },
  { question: 'Where are my settings and profile changes saved?', answer: 'Settings, budgets, goals, transactions, and profile details are saved to your authenticated ExpenseFlow account.' },
  { question: 'Can I use a different currency?', answer: 'You can choose a preferred currency in Settings. Existing amounts are not converted using live exchange rates.' },
]

export default function Help() {
  const { profile } = useOutletContext()
  const [query, setQuery] = useState('')
  const [openQuestion, setOpenQuestion] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ name: profile.name, email: profile.email, message: '' })
  const filteredFaqs = useMemo(() => {
    const term = query.trim().toLowerCase()
    return term ? faqs.filter((faq) => `${faq.question} ${faq.answer}`.toLowerCase().includes(term)) : faqs
  }, [query])

  const submitSupportRequest = async (event) => {
    event.preventDefault()
    setError('')
    try {
      await apiRequest('/support/requests/', { method: 'POST', body: form })
      setSubmitted(true)
      setForm({ name: profile.name, email: profile.email, message: '' })
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="mb-1 text-small font-semibold text-primary-ink">We’re here to help</p>
        <h2 className="text-h2">Help & support</h2>
        <p className="mt-1 text-body text-muted">Find answers or send us a message.</p>
      </header>

      <Card className="p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-primary-soft text-primary-ink"><Search size={19} /></span>
          <div className="min-w-0 flex-1">
            <h3 className="text-h4">Frequently asked questions</h3>
            <p className="mt-0.5 text-small text-muted">Search common questions about using ExpenseFlow.</p>
            <div className="relative mt-4">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search help articles..."
                className="h-10 w-full rounded-md border border-line bg-surface pl-9 pr-3 text-small placeholder:text-muted focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15" />
            </div>
          </div>
        </div>
        <div className="mt-5 divide-y divide-line border-t border-line">
          {filteredFaqs.map((faq, index) => {
            const expanded = openQuestion === index
            return (
              <div key={faq.question}>
                <button type="button" aria-expanded={expanded} onClick={() => setOpenQuestion(expanded ? -1 : index)}
                  className="flex w-full items-center justify-between gap-4 py-4 text-left text-small font-semibold hover:text-primary-ink">
                  {faq.question}
                  <span className={`text-muted transition-transform ${expanded ? 'rotate-180' : ''}`} aria-hidden>⌄</span>
                </button>
                {expanded && <p className="max-w-3xl pb-4 pr-8 text-small leading-6 text-muted">{faq.answer}</p>}
              </div>
            )
          })}
          {filteredFaqs.length === 0 && <p className="py-6 text-center text-small text-muted">No help articles matched. Try a different search.</p>}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
        <Card className="p-5">
          <span className="grid h-10 w-10 place-items-center rounded-md bg-success-soft text-success"><MessageCircle size={19} /></span>
          <h3 className="mt-4 text-h4">Still need a hand?</h3>
          <p className="mt-1 text-small leading-6 text-muted">Send a support request. It will be saved to your account for the team to review.</p>
          <a href="mailto:support@expenseflow.app" className="mt-4 inline-flex items-center gap-2 text-small font-bold text-primary-ink hover:underline">
            <Mail size={15} /> support@expenseflow.app
          </a>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-md bg-primary-soft text-primary-ink"><LifeBuoy size={19} /></span>
            <div>
              <h3 className="text-h4">Contact support</h3>
              <p className="text-small text-muted">Tell us what you need help with.</p>
            </div>
          </div>
          {submitted ? (
            <div role="status" className="mt-5 rounded-md border border-warning/30 bg-warning-soft p-4 text-small leading-6 text-warning">
              Thanks for reaching out. Your request was saved; email delivery notifications are not configured.
              <Button variant="ghost" size="sm" className="mt-2 !px-0" onClick={() => setSubmitted(false)}>Write another message</Button>
            </div>
          ) : (
            <form onSubmit={submitSupportRequest} className="mt-5 space-y-4">
              {error && <p role="alert" className="rounded-md bg-danger-soft p-3 text-small text-danger">{error}</p>}
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Your name" required maxLength={80} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
                <Input label="Email address" required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
              </div>
              <div>
                <label htmlFor="support-message" className="mb-1.5 block text-small font-semibold">Message</label>
                <textarea id="support-message" required rows={4} maxLength={2000} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })}
                  className="w-full resize-y rounded-md border border-line bg-surface px-3 py-2.5 text-small placeholder:text-muted focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15" placeholder="How can we help?" />
              </div>
              <Button type="submit" icon={Mail}>Send request</Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  )
}
