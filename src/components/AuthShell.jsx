import { Link } from 'react-router-dom'
import Logo from './layout/Logo'
import { Card } from './ui'

export default function AuthShell({ title, description, children, footer }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center justify-center gap-3 text-ink">
          <Logo size={40} />
          <span>
            <span className="block text-h4 leading-5">ExpenseFlow</span>
            <span className="block text-caption text-muted">Understand your money.</span>
          </span>
        </Link>
        <Card className="p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-h2">{title}</h1>
            <p className="mt-1 text-small text-muted">{description}</p>
          </div>
          {children}
          {footer && <div className="mt-6 border-t border-line pt-5 text-center text-small text-muted">{footer}</div>}
        </Card>
        <p className="mt-4 text-center text-caption text-muted">Your signed-in session protects your ExpenseFlow data.</p>
      </div>
    </main>
  )
}
