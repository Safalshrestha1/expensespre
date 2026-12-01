import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Check, Mail, Save, UserRound } from 'lucide-react'
import { Badge, Button, Card, Input } from '../components/ui'

export default function Profile() {
  const { profile, updateProfile } = useOutletContext()
  const [form, setForm] = useState(profile)
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setForm(profile)
  }, [profile])

  const saveProfile = async (event) => {
    event.preventDefault()
    const name = form.name.trim()
    const email = form.email.trim()
    if (!name || !email) return
    const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
    setSaving(true)
    setError('')
    try {
      await updateProfile({ ...profile, name, email, initials })
      setSaved(true)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  const discardChanges = () => {
    setForm(profile)
    setSaved(false)
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="mb-1 text-small font-semibold text-primary-ink">Account</p>
        <h2 className="text-h2">Your profile</h2>
        <p className="mt-1 text-body text-muted">Update the personal details shown in ExpenseFlow.</p>
      </header>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-5 border-b border-line bg-sunken/50 p-5 sm:flex-row sm:items-center sm:p-6">
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-primary text-h3 font-extrabold text-white">{profile.initials}</span>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-h3">{profile.name}</h3>
            <p className="mt-1 flex items-center gap-1.5 text-small text-muted"><Mail size={14} /> {profile.email}</p>
          </div>
          <Badge tone="success" dot>Account profile</Badge>
        </div>

        <form onSubmit={saveProfile} className="space-y-5 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <UserRound size={17} className="text-muted" />
            <h3 className="text-h4">Personal information</h3>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Full name" required maxLength={80} value={form.name} onChange={(event) => { setForm({ ...form, name: event.target.value }); setSaved(false) }} />
            <Input label="Email address" required type="email" maxLength={120} value={form.email} onChange={(event) => { setForm({ ...form, email: event.target.value }); setSaved(false) }} />
          </div>
          <p className="text-caption text-muted">Profile details are saved to your authenticated ExpenseFlow account.</p>
          {error && <p role="alert" className="rounded-md bg-danger-soft p-3 text-small text-danger">{error}</p>}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <div className="min-h-5 text-small text-success" role="status">
              {saved && <span className="inline-flex items-center gap-1.5"><Check size={15} /> Profile saved</span>}
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="ghost" disabled={saving} onClick={discardChanges}>Discard</Button>
              <Button type="submit" icon={Save} disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</Button>
            </div>
          </div>
        </form>
      </Card>

      <Card className="p-5">
        <h3 className="text-h4">Account details</h3>
        <p className="mt-1 text-small text-muted">Authentication is handled by the ExpenseFlow backend. Bank connections are not configured.</p>
      </Card>
    </div>
  )
}
