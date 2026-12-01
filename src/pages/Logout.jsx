import { Navigate, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { LogOut, ShieldCheck } from 'lucide-react'
import { Button } from '../components/ui'
import AuthShell from '../components/AuthShell'
import { useAuth } from '../AuthContext'

export default function Logout() {
  const { session, signOut } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')

  if (!session) return <Navigate to="/login" replace />

  const confirmSignOut = async () => {
    setError('')
    try {
      await signOut()
      navigate('/login', { replace: true, state: { signedOut: true } })
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <AuthShell title="Sign out?" description={`You’re signed in as ${session.email}.`}>
      <div className="mb-6 flex items-start gap-3 rounded-md bg-sunken p-4">
        <ShieldCheck size={18} className="mt-0.5 shrink-0 text-primary-ink" />
        <p className="text-small leading-5 text-muted">This ends your signed-in session. Your transactions, budgets, and goals remain saved to your account.</p>
      </div>
      {error && <p role="alert" className="mb-4 rounded-md bg-danger-soft p-3 text-small text-danger">{error}</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        <Button variant="secondary" onClick={() => navigate(-1)}>Stay signed in</Button>
        <Button variant="danger" icon={LogOut} onClick={confirmSignOut}>Sign out</Button>
      </div>
    </AuthShell>
  )
}
