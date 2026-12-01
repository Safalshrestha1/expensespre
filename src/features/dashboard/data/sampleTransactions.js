import { toISO } from '../lib/dates'

/**
 * Deterministic, realistic sample ledger (NPR) ending today, so the dashboard never looks stale.
 * Replace `useTransactions` with a real API call later; nothing else needs to change.
 */
function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const FOOD = ['Bhatbhateni Supermarket', 'Foodmandu order', 'Momo at Newroad', 'Himalayan Java', 'Thakali Kitchen', 'Tea & snacks', 'Local vegetable market', 'Pizza night']
const TRANSPORT = ['Pathao ride', 'inDrive ride', 'Sajha Yatayat pass', 'Micro bus fare', 'Petrol — Kathmandu Pump', 'Bike service']
const SHOP = ['Daraz order', 'Clothing — Ason', 'Shoes', 'Electronics accessory', 'Home essentials', 'Online order']
const HEALTH = ['Pharmacy', 'Dental clinic', 'Teaching Hospital OPD', 'Lab tests', 'Eye check-up']
const OTHER = ['Movie tickets (QFX)', 'Salon', 'Gift for friend', 'Donation', 'Netflix subscription', 'Weekend outing']

export function generateSampleTransactions(today = new Date(), monthsBack = 13) {
  const rand = rng(20260)
  const int = (a, b) => Math.round(a + rand() * (b - a))
  const pick = (arr) => arr[Math.floor(rand() * arr.length)]
  const round = (n, step) => Math.round(n / step) * step
  const txs = []
  let id = 1
  const add = (date, name, category, amount, type = 'expense') => {
    if (date > today || amount <= 0) return
    txs.push({ id: `t${id++}`, name, category, date: toISO(date), amount, type })
  }

  for (let m = monthsBack; m >= 0; m--) {
    const first = new Date(today.getFullYear(), today.getMonth() - m, 1)
    const Y = first.getFullYear()
    const M = first.getMonth()
    const dim = new Date(Y, M + 1, 0).getDate()
    const day = (d) => new Date(Y, M, Math.min(d, dim))
    const festive = M === 9 || M === 10 // Dashain / Tihar season lifts shopping and food

    add(day(1), 'Salary — Monthly', 'income', m >= 5 ? 82000 : 90000, 'income')
    if (rand() < 0.55) add(day(int(12, 24)), 'Freelance project', 'income', round(int(7000, 22000), 500), 'income')

    add(day(2), 'Monthly rent', 'bills', 18000)
    add(day(int(8, 12)), 'NEA electricity bill', 'bills', round(int(1400, 2900), 10))
    add(day(10), 'WorldLink internet', 'bills', 1600)
    add(day(int(4, 8)), 'NTC mobile recharge', 'bills', 500)
    add(day(int(18, 24)), 'Ncell data pack', 'bills', 1000)
    add(day(15), 'Water & waste', 'bills', 600)

    add(day(5), 'Tuition fee', 'education', 8000)
    if (rand() < 0.5) add(day(int(6, 26)), 'Books & stationery', 'education', round(int(600, 2800), 10))

    const foodN = int(10, 14) + (festive ? 3 : 0)
    for (let i = 0; i < foodN; i++) add(day(int(1, dim)), pick(FOOD), 'food', round(int(200, 1300), 10))
    add(day(int(6, 10)), 'Bhatbhateni Supermarket', 'food', round(int(2200, 4200), 10))
    add(day(int(20, 26)), 'Bhatbhateni Supermarket', 'food', round(int(2200, 4200), 10))

    const trN = int(7, 10)
    for (let i = 0; i < trN; i++) add(day(int(1, dim)), pick(TRANSPORT), 'transportation', round(int(80, 1400), 10))
    add(day(int(3, 12)), 'Petrol — Kathmandu Pump', 'transportation', round(int(900, 1800), 10))
    add(day(int(16, 27)), 'Petrol — Kathmandu Pump', 'transportation', round(int(900, 1800), 10))

    const shopN = int(2, 3) + (festive ? 1 : 0)
    for (let i = 0; i < shopN; i++) {
      const festiveBump = festive ? int(1200, 3000) : 0
      add(day(int(1, dim)), pick(SHOP), 'shopping', round(int(1400, 5200) + festiveBump, 10))
    }

    const healthN = rand() < 0.6 ? int(1, 2) : 0
    for (let i = 0; i < healthN; i++) add(day(int(1, dim)), pick(HEALTH), 'healthcare', round(int(500, 3800), 10))

    const otherN = int(2, 4)
    for (let i = 0; i < otherN; i++) add(day(int(1, dim)), pick(OTHER), 'others', round(int(300, 3000), 10))
  }

  return txs.sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1) || b.id.localeCompare(a.id, undefined, { numeric: true }))
}
