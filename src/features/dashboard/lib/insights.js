import { CATEGORY_BY_ID } from './categories'
import { formatNPR, pctChange } from './finance'
import { monthLabel } from './dates'

const PRIORITY = { danger: 0, warning: 1, info: 2, success: 3 }
const pct = (n, d = 0) => `${Math.abs(n).toFixed(d)}%`

/**
 * Rule-based recommendations computed from the transactions in view. Deterministic and explainable;
 * these are NOT model output and the UI labels them as such.
 */
export function generateFinancialInsights({ summary, prevSummary, breakdown, prevBreakdown, rangeTxs }) {
  const out = []

  if (summary.income > 0 && summary.savingsRate !== null) {
    const rate = summary.savingsRate * 100
    if (rate < 0) {
      out.push({ id: 'overspend', tone: 'danger', title: 'Spending exceeds income', body: `You spent ${formatNPR(-summary.balance)} more than you earned in this period. Pause non-essential purchases until income catches up.` })
    } else if (rate < 20) {
      const gap = summary.income * 0.2 - summary.balance
      out.push({ id: 'savings', tone: 'warning', title: 'Savings rate is below 20%', body: `You kept ${pct(rate)} of income. Reaching a 20% target would mean setting aside about ${formatNPR(gap)} more over this period.` })
    } else {
      out.push({ id: 'savings', tone: 'success', title: 'Healthy savings rate', body: `You kept ${pct(rate)} of your income, ${formatNPR(summary.balance)} in total. Consider moving part of it into a goal.` })
    }
  }

  const prevById = Object.fromEntries(prevBreakdown.items.map((c) => [c.id, c.amount]))
  const spike = breakdown.items
    .map((c) => ({ ...c, delta: c.amount - (prevById[c.id] ?? 0), change: pctChange(c.amount, prevById[c.id] ?? 0) }))
    .filter((c) => c.change !== null && c.change >= 20 && c.delta >= 1500)
    .sort((a, b) => b.delta - a.delta)[0]
  if (spike) {
    out.push({ id: 'spike', tone: 'warning', category: spike.id, title: `${spike.label} spending is up ${pct(spike.change)}`, body: `That is ${formatNPR(spike.delta)} more than the previous period. A monthly cap for ${spike.label.toLowerCase()} would keep it in check.` })
  }

  const top = breakdown.items[0]
  if (top && breakdown.total > 0 && top.share >= 0.3) {
    out.push({
      id: 'top',
      tone: 'info',
      category: top.id,
      title: `${top.label} is ${pct(top.share * 100)} of your spending`,
      body: top.id === 'bills' ? 'Fixed costs such as rent are hard to trim, so look at variable categories first for savings.' : `As your largest category, even a 10% cut here frees about ${formatNPR(top.amount * 0.1)}.`,
    })
  }

  const spendChange = pctChange(summary.expenses, prevSummary.expenses)
  if (spendChange !== null && spendChange <= -5) {
    out.push({ id: 'down', tone: 'success', title: `Spending is down ${pct(spendChange)}`, body: `You spent ${formatNPR(prevSummary.expenses - summary.expenses)} less than in the previous period. Keep this momentum going.` })
  } else if (spendChange !== null && spendChange >= 10) {
    out.push({ id: 'up', tone: 'warning', title: `Spending is up ${pct(spendChange)}`, body: `Expenses rose by ${formatNPR(summary.expenses - prevSummary.expenses)} versus the previous period. Review the category list to see where it went.` })
  }

  const biggest = rangeTxs.filter((t) => t.type === 'expense').sort((a, b) => b.amount - a.amount)[0]
  if (biggest && biggest.amount >= 5000) {
    out.push({ id: 'largest', tone: 'info', category: biggest.category, title: 'Your largest single expense', body: `${biggest.name} (${formatNPR(biggest.amount)}) accounted for ${pct((biggest.amount / summary.expenses) * 100)} of spending in this period.` })
  }

  return out.sort((a, b) => PRIORITY[a.tone] - PRIORITY[b.tone]).slice(0, 6)
}

/** Insight cards beside the forecast. API-provided insights win; otherwise derived from the forecast + history. */
export function buildPredictionInsights({ prediction, history, lastActual }) {
  if (prediction.insights?.length) return prediction.insights.slice(0, 3)
  const next = prediction.nextMonth
  const out = []
  const nextName = monthLabel(next.key, { long: true })

  if (lastActual) {
    const ch = pctChange(next.amount, lastActual.total)
    if (ch !== null) {
      out.push({
        id: 'vs-last',
        tone: ch > 5 ? 'warning' : ch < -5 ? 'success' : 'info',
        title: ch > 5 ? `${nextName} may cost more` : ch < -5 ? `${nextName} may cost less` : `${nextName} looks steady`,
        body: `The estimate is ${formatNPR(next.amount)}, ${Math.abs(ch) < 0.5 ? 'about the same as' : `${pct(ch, 1)} ${ch > 0 ? 'above' : 'below'}`} ${monthLabel(lastActual.key, { long: true })}'s actual ${formatNPR(lastActual.total)}.`,
      })
    }
  }

  if (history.length >= 4) {
    const last = history[history.length - 1]
    const base = history.slice(-4, -1)
    const mover = Object.keys(CATEGORY_BY_ID)
      .filter((id) => id !== 'income')
      .map((id) => {
        const avg = base.reduce((s, h) => s + (h.byCategory[id] ?? 0), 0) / base.length
        return { id, delta: (last.byCategory[id] ?? 0) - avg }
      })
      .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))[0]
    if (mover && Math.abs(mover.delta) >= 1000) {
      const label = CATEGORY_BY_ID[mover.id].label
      out.push({
        id: 'mover',
        tone: mover.delta > 0 ? 'warning' : 'success',
        category: mover.id,
        title: `${label} moved the most`,
        body: `${label} was ${formatNPR(Math.abs(mover.delta))} ${mover.delta > 0 ? 'above' : 'below'} its 3-month average last month, which is the biggest shift in your spending pattern.`,
      })
    }
  }

  const avgIncome = history.slice(-6).reduce((s, h) => s + h.income, 0) / Math.max(1, history.slice(-6).length)
  if (avgIncome > 0) {
    const share = (next.amount / avgIncome) * 100
    out.push({
      id: 'headroom',
      tone: share > 80 ? 'warning' : 'success',
      title: share > 80 ? 'Tight month ahead' : 'Room to save',
      body: `The estimate uses ${pct(share)} of your average monthly income, leaving about ${formatNPR(Math.max(0, avgIncome - next.amount))} for savings.`,
    })
  }
  return out.slice(0, 3)
}
