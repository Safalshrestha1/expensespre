import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, LogIn } from 'lucide-react'
import { Button, Input } from '../components/ui'
import AuthShell from '../components/AuthShell'
import { useAuth } from '../AuthContext'

export default function Login() {
  const { session, authError, signIn } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  if (session) return <Navigate to="/" replace />

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    try {
      await signIn(email, password)
      const destination = location.state?.from?.pathname || '/'
      navigate(destination, { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      description="Sign in to continue to your ExpenseFlow dashboard."
      footer={<>New to ExpenseFlow? <Link to="/signup" className="font-bold text-primary-ink hover:underline">Create an account</Link></>}
    >
      <div className="mb-5 rounded-md border border-warning/30 bg-warning-soft p-3 text-caption leading-5 text-warning">
        Your password is sent securely to the configured ExpenseFlow backend and is never stored in browser storage.
      </div>
      {(authError || error) && <p role="alert" className="mb-4 rounded-md bg-danger-soft p-3 text-small text-danger">{error || authError}</p>}
      {location.state?.signedOut && (
        <p role="status" className="mb-4 rounded-md bg-success-soft p-3 text-small font-semibold text-success">
          You’ve signed out.
        </p>
      )}
      <form onSubmit={submit} className="space-y-4">
        <Input label="Email address" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
        <div>
          <label htmlFor="login-password" className="mb-1.5 block text-small font-semibold">Password</label>
          <div className="relative">
            <input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-10 w-full rounded-md border border-line bg-surface px-3 pr-11 text-small placeholder:text-muted focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15" placeholder="Enter your password" />
            <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded text-muted hover:bg-sunken hover:text-ink">
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
        <Button type="submit" className="w-full" icon={LogIn}>Sign in</Button>
      </form>
    </AuthShell>
  )
}
