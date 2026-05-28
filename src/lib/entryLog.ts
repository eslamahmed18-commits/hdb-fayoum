import { parseISO, format } from 'date-fns'
import { ar } from 'date-fns/locale'
import type { DailyEntry } from '../types'
import { liabilityCurrentSavings, liabilityCertificates, liabilityTotal } from '../types'
import { todayISO } from './calculations'

export interface EntryRow {
  entry: DailyEntry | null
  date: string
  isToday: boolean
  hasData: boolean
  currentSavings: number
  certificates: number
  depositsTotal: number
  assets: number
  cards: number
  internetBank: number
  insurance: number
  ntb: number
  visits: number
  calls: number
  loanSigned: number
  cardSigned: number
}

export interface MonthGroup {
  monthKey: string
  monthLabel: string
  rows: EntryRow[]
  totals: {
    deposits: number
    assets: number
    cards: number
    ntb: number
    visits: number
    calls: number
  }
}

export function buildEntryRow(entry: DailyEntry | undefined, date: string, today = todayISO()): EntryRow {
  const isToday = date === today
  if (!entry) {
    return {
      entry: null,
      date,
      isToday,
      hasData: false,
      currentSavings: 0,
      certificates: 0,
      depositsTotal: 0,
      assets: 0,
      cards: 0,
      internetBank: 0,
      insurance: 0,
      ntb: 0,
      visits: 0,
      calls: 0,
      loanSigned: 0,
      cardSigned: 0
    }
  }
  return {
    entry,
    date,
    isToday,
    hasData: true,
    currentSavings: liabilityCurrentSavings(entry.liabilities),
    certificates: liabilityCertificates(entry.liabilities),
    depositsTotal: liabilityTotal(entry.liabilities),
    assets: entry.assets,
    cards: entry.cards,
    internetBank: entry.internet_bank,
    insurance: entry.bank_insurance.success,
    ntb: entry.ntb,
    visits: entry.visits,
    calls: entry.calls,
    loanSigned: entry.loanExtra.signedCount,
    cardSigned: entry.cardExtra.signedCount
  }
}

export function groupEntriesByMonth(
  entries: DailyEntry[],
  employeeId: string,
  includeTodayIfMissing = true
): MonthGroup[] {
  const today = todayISO()
  const byDate = new Map<string, DailyEntry>()
  for (const e of entries.filter(x => x.employeeId === employeeId)) {
    byDate.set(e.date, e)
  }

  const dates = new Set(byDate.keys())
  if (includeTodayIfMissing) dates.add(today)

  const sortedDates = [...dates].sort((a, b) => b.localeCompare(a))

  const monthMap = new Map<string, EntryRow[]>()
  for (const date of sortedDates) {
    const row = buildEntryRow(byDate.get(date), date, today)
    const monthKey = date.slice(0, 7)
    const list = monthMap.get(monthKey) ?? []
    list.push(row)
    monthMap.set(monthKey, list)
  }

  return [...monthMap.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([monthKey, rows]) => {
      const monthLabel = format(parseISO(`${monthKey}-01`), 'MMMM yyyy', { locale: ar })
      const totals = rows.reduce(
        (acc, r) => ({
          deposits: acc.deposits + r.depositsTotal,
          assets: acc.assets + r.assets,
          cards: acc.cards + r.cards,
          ntb: acc.ntb + r.ntb,
          visits: acc.visits + r.visits,
          calls: acc.calls + r.calls
        }),
        { deposits: 0, assets: 0, cards: 0, ntb: 0, visits: 0, calls: 0 }
      )
      return { monthKey, monthLabel, rows: rows.sort((a, b) => b.date.localeCompare(a.date)), totals }
    })
}

export function fmtEntryDate(date: string, today = todayISO()): string {
  if (date === today) return 'اليوم'
  const d = parseISO(date)
  return format(d, 'EEEE d MMM', { locale: ar })
}

export function fmtNum(n: number): string {
  if (n === 0) return '—'
  return n.toLocaleString('ar-EG')
}
