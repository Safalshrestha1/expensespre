import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, UserPlus } from 'lucide-react'
import { Button, Input } from '../components/ui'
import AuthShell from '../components/AuthShell'
import { useAuth } from '../AuthContext'

export default function Signup() {
  const { session, signUp } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  if (session) return <Navigate to="/" replace />

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!form.name.trim()) {
      setError('Enter your name.')
      return
    }
    if (form.password.length < 8) {
      setError('Use at least 8 characters for your password.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('The passwords do not match.')
      return
    }
    try {
      await signUp({ name: form.name, email: form.email, password: form.password })
      navigate('/', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <AuthShell
      title="Create your account"
      description="Create an account to start tracking your expenses."
      footer={<>Already have a profile? <Link to="/login" className="font-bold text-primary-ink hover:underline">Sign in</Link></>}
    >
      <div className="mb-5 rounded-md border border-warning/30 bg-warning-soft p-3 text-caption leading-5 text-warning">
        Passwords are validated and hashed by the backend. Use at least 8 characters and avoid common passwords.
      </div>
      <form onSubmit={submit} className="space-y-4">
        <Input label="Full name" autoComplete="name" required maxLength={80} value={form.name} onChange={(event) => { setForm({ ...form, name: event.target.value }); setError('') }} placeholder="Your name" />
        <Input label="Email address" type="email" autoComplete="email" required value={form.email} onChange={(event) => { setForm({ ...form, email: event.target.value }); setError('') }} placeholder="you@example.com" />
        <div>
          <label htmlFor="signup-password" className="mb-1.5 block text-small font-semibold">Password</label>
          <div className="relative">
            <input id="signup-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} required value={form.password}
              onChange={(event) => { setForm({ ...form, password: event.target.value }); setError('') }}
              className="h-10 w-full rounded-md border border-line bg-surface px-3 pr-11 text-small placeholder:text-muted focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15" placeholder="At least 8 characters" />
            <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded text-muted hover:bg-sunken hover:text-ink">
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
        <Input label="Confirm password" type="password" autoComplete="new-password" required value={form.confirmPassword}
          onChange={(event) => { setForm({ ...form, confirmPassword: event.target.value }); setError('') }} />
        {error && <p role="alert" className="text-small font-medium text-danger">{error}</p>}
        <Button type="submit" className="w-full" icon={UserPlus}>Create account</Button>
      </form>
    </AuthShell>
  )
}
