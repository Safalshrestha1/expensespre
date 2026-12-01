import { Utensils, Bus, ShoppingBag, GraduationCap, HeartPulse, Receipt, Shapes, Wallet } from 'lucide-react'

/** Expense categories. `color` is a fixed data-viz hue that reads on both light and dark surfaces. */
export const CATEGORIES = [
  { id: 'food', label: 'Food', icon: Utensils, color: '#6D36FF' },
  { id: 'transportation', label: 'Transportation', icon: Bus, color: '#4F8BFF' },
  { id: 'shopping', label: 'Shopping', icon: ShoppingBag, color: '#D946A8' },
  { id: 'education', label: 'Education', icon: GraduationCap, color: '#0E9F6E' },
  { id: 'healthcare', label: 'Healthcare', icon: HeartPulse, color: '#E05555' },
  { id: 'bills', label: 'Bills and Utilities', icon: Receipt, color: '#C9840A' },
  { id: 'others', label: 'Others', icon: Shapes, color: '#8A8DA8' },
]

export const INCOME_CATEGORY = { id: 'income', label: 'Income', icon: Wallet, color: '#0E9F6E' }

export const CATEGORY_BY_ID = Object.fromEntries([...CATEGORIES, INCOME_CATEGORY].map((c) => [c.id, c]))
