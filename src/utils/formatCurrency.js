export default function formatCurrency(value, currency = 'NPR') {
  const amount = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Number(value) || 0)
  return `${currency} ${amount}`
}
