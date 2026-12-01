import { Link, useOutletContext } from 'react-router-dom'
import { Bell, ChevronRight, Globe2, Palette, RotateCcw, ShieldCheck } from 'lucide-react'
import { Button, Card } from '../components/ui'

const defaultPreferences = {
  currency: 'NPR',
  date_format: 'en-GB',
  budget_alerts: true,
  weekly_summary: false,
  product_updates: true,
}

const notificationOptions = [
  { key: 'budget_alerts', title: 'Budget alerts', description: 'Get notified when a category is close to its limit.' },
  { key: 'weekly_summary', title: 'Weekly summary', description: 'A quick weekly overview of income and spending.' },
  { key: 'product_updates', title: 'Product updates', description: 'Hear about new features and improvements.' },
]

function PreferenceSwitch({ checked, onChange, label, disabled }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={onChange} disabled={disabled}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${checked ? 'bg-primary' : 'bg-line'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-[1.375rem]' : 'translate-x-0.5'}`} />
    </button>
  )
}

export default function Settings() {
  const {
    preferences: savedPreferences,
    preferencesLoading: loading,
    preferencesError: error,
    updatePreferences: savePreferences,
  } = useOutletContext()
  const preferences = savedPreferences || defaultPreferences

  const updatePreference = async (key, value) => {
    try {
      await savePreferences({ [key]: value })
    } catch {
      return
    }
  }

  const resetPreferences = async () => {
    if (window.confirm('Reset your preferences to the defaults?')) {
      try {
        await savePreferences(defaultPreferences)
      } catch {
        return
      }
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="mb-1 text-small font-semibold text-primary-ink">Make it yours</p>
        <h2 className="text-h2">Settings</h2>
        <p className="mt-1 text-body text-muted">Manage the preferences for your account.</p>
      </header>

      {error && <p role="alert" className="rounded-md bg-danger-soft p-3 text-small text-danger">{error}</p>}

      <Card>
        <div className="flex items-center gap-3 border-b border-line p-5">
          <span className="grid h-10 w-10 place-items-center rounded-md bg-primary-soft text-primary-ink"><Globe2 size={19} /></span>
          <div>
            <h3 className="text-h4">Regional preferences</h3>
            <p className="text-small text-muted">Set regional preferences for your account.</p>
          </div>
        </div>
        <div className="grid gap-5 p-5 sm:grid-cols-2">
          <div>
            <label htmlFor="currency-setting" className="mb-1.5 block text-small font-semibold">Preferred currency</label>
            <select id="currency-setting" disabled={loading} value={preferences.currency} onChange={(event) => updatePreference('currency', event.target.value)}
              className="h-10 w-full rounded-md border border-line bg-surface px-3 text-small focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15">
              <option value="NPR">NPR — Nepalese rupee</option>
              <option value="USD">USD — US dollar</option>
              <option value="INR">INR — Indian rupee</option>
            </select>
            <p className="mt-1.5 text-caption text-muted">Amounts are not converted using live exchange rates.</p>
          </div>
          <div>
            <label htmlFor="date-setting" className="mb-1.5 block text-small font-semibold">Date format</label>
            <select id="date-setting" disabled={loading} value={preferences.date_format} onChange={(event) => updatePreference('date_format', event.target.value)}
              className="h-10 w-full rounded-md border border-line bg-surface px-3 text-small focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15">
              <option value="en-GB">DD/MM/YYYY</option>
              <option value="en-US">MM/DD/YYYY</option>
              <option value="sv-SE">YYYY-MM-DD</option>
            </select>
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex items-center gap-3 border-b border-line p-5">
          <span className="grid h-10 w-10 place-items-center rounded-md bg-warning-soft text-warning"><Bell size={19} /></span>
          <div>
            <h3 className="text-h4">Notifications</h3>
            <p className="text-small text-muted">Choose which reminders you want to see.</p>
          </div>
        </div>
        <div className="divide-y divide-line px-5">
          {notificationOptions.map((option) => (
            <div key={option.key} className="flex items-center justify-between gap-4 py-4">
              <div>
                <p className="text-small font-semibold">{option.title}</p>
                <p className="mt-0.5 text-caption text-muted">{option.description}</p>
              </div>
              <PreferenceSwitch disabled={loading} checked={Boolean(preferences[option.key])} onChange={() => updatePreference(option.key, !preferences[option.key])} label={option.title} />
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-success-soft text-success"><ShieldCheck size={19} /></span>
            <div>
              <h3 className="text-h4">Account privacy</h3>
              <p className="mt-1 max-w-2xl text-small leading-5 text-muted">Account settings and financial records are saved to your ExpenseFlow account.</p>
            </div>
          </div>
          <Link to="/profile" className="inline-flex shrink-0 items-center gap-1 text-small font-semibold text-primary-ink hover:underline">Profile <ChevronRight size={15} /></Link>
        </div>
      </Card>

      <div className="flex justify-end">
        <Button variant="secondary" icon={RotateCcw} onClick={resetPreferences}>Reset preferences</Button>
      </div>

      <div className="flex items-center gap-2 text-caption text-muted">
        <Palette size={14} />
        Theme appearance is controlled with the theme toggle in the top navigation and saved in this browser.
      </div>
    </div>
  )
}
