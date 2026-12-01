export const user = { name: 'Aarav Sharma', email: 'aarav@expenseflow.app', initials: 'AS' }

export const dateRanges = [
  { id: 'month', label: 'This month' },
  { id: '30d', label: 'Last 30 days' },
  { id: '90d', label: 'Last 3 months' },
  { id: 'year', label: 'This year' },
]

export const initialNotifications = [
  { id: 1, kind: 'budget_alerts', tone: 'warning', title: 'Budget reminder', body: 'Review your category limits and recent spending.', time: '12 min ago', unread: true },
  { id: 2, kind: 'product_updates', tone: 'primary', title: 'Forecast ready', body: 'Your latest expense forecast is available.', time: '2 hr ago', unread: true },
  { id: 3, kind: 'goal', tone: 'success', title: 'Goal milestone', body: 'A savings goal is making progress.', time: 'Yesterday', unread: false },
  { id: 4, kind: 'weekly_summary', tone: 'success', title: 'Weekly summary ready', body: 'Your latest weekly activity summary is available.', time: 'Monday', unread: false },
]

export const searchSuggestions = [
  { label: 'Transactions', to: '/transactions', hint: 'Browse every payment' },
  { label: 'Spending forecast', to: '/prediction', hint: 'Next month’s projection' },
  { label: 'Monthly report', to: '/analytics', hint: 'Trends by category' },
  { label: 'Dining budget', to: '/budgets', hint: 'Limit and usage' },
]
