import { useMemo } from 'react'
import { generateSampleTransactions } from '../data/sampleTransactions'

/**
 * Single data entry point for the dashboard.
 * Today: realistic sample data. Later: fetch from Django (e.g. GET /api/transactions/) and keep this return shape.
 */
export function useTransactions(today) {
  const transactions = useMemo(() => generateSampleTransactions(today), [today])
  return { transactions, status: 'ready', isSample: true }
}
