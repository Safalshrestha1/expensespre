import { LayoutDashboard, ArrowLeftRight, BrainCircuit, ChartNoAxesCombined, Wallet, Target, LifeBuoy, Settings } from 'lucide-react'

export const mainNav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true, group: 'Overview' },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight, group: 'Activity' },
  { to: '/prediction', label: 'Expense Prediction', icon: BrainCircuit, group: 'Insights' },
  { to: '/analytics', label: 'Analytics', icon: ChartNoAxesCombined, group: 'Insights' },
  { to: '/budgets', label: 'Budgets', icon: Wallet, group: 'Planning' },
  { to: '/goals', label: 'Savings Goals', icon: Target, group: 'Planning' },
]

export const footerNav = [
  { to: '/help', label: 'Help & Support', icon: LifeBuoy },
  { to: '/settings', label: 'Settings', icon: Settings },
]

const extra = [
  { to: '/profile', label: 'Profile' },
  { to: '/design-system', label: 'Design system' },
]

/** Resolve page title + breadcrumb trail from the current pathname. */
export function getRouteMeta(pathname) {
  const all = [...mainNav, ...footerNav, ...extra]
  const hit = all.find((r) => (r.to === '/' ? pathname === '/' : pathname === r.to || pathname.startsWith(r.to + '/')))
  const title = hit ? hit.label : 'Not found'
  const crumbs = hit && hit.to === '/' ? ['ExpenseFlow'] : ['ExpenseFlow', title]
  return { title, crumbs }
}
