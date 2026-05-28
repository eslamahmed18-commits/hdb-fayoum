import {
  startOfWeek, endOfWeek, startOfMonth, endOfMonth,
  startOfQuarter, endOfQuarter, startOfYear, endOfYear,
  parseISO, isWithinInterval, differenceInBusinessDays, format, addDays
} from 'date-fns'
import { ar } from 'date-fns/locale'
import type {
  DailyEntry, Employee, Period, ProductKey, WeeklyTargets,
  EmployeePerformance, ProductAchievement, PendingItem, Achievement
} from '../types'
import {
  PRODUCT_WEIGHTS, PRODUCT_LABELS, SCORING_PRODUCT_KEYS,
  liabilityCurrentSavings, liabilityCertificates, splitLiabilityWeeklyTarget,
  classificationFromPct, classificationLabel
} from '../types'
import { WORK_DAYS_PER_WEEK } from '../data/employees'

export function periodRange(period: Period, ref = new Date()): { start: Date; end: Date } {
  switch (period) {
    case 'week':
      return { start: startOfWeek(ref, { weekStartsOn: 6 }), end: endOfWeek(ref, { weekStartsOn: 6 }) }
    case 'month':
      return { start: startOfMonth(ref), end: endOfMonth(ref) }
    case 'quarter':
      return { start: startOfQuarter(ref), end: endOfQuarter(ref) }
    case 'year':
      return { start: startOfYear(ref), end: endOfYear(ref) }
  }
}

export function periodMultiplier(period: Period): number {
  switch (period) {
    case 'week': return 1
    case 'month': return 4
    case 'quarter': return 13
    case 'year': return 52
  }
}

export function expectedPctForPeriod(period: Period, ref = new Date()): number {
  const { start, end } = periodRange(period, ref)
  const now = ref > end ? end : ref
  const totalDays = Math.max(1, differenceInBusinessDays(end, start) + 1)
  const elapsed = Math.max(0, differenceInBusinessDays(now, start) + 1)
  if (period === 'week') {
    const dayOfWeek = Math.min(elapsed, WORK_DAYS_PER_WEEK)
    return (dayOfWeek / WORK_DAYS_PER_WEEK) * 100
  }
  return Math.min(100, (elapsed / totalDays) * 100)
}

export function filterEntries(entries: DailyEntry[], employeeId: string, period: Period, ref = new Date()): DailyEntry[] {
  const { start, end } = periodRange(period, ref)
  return entries.filter(e => {
    if (e.employeeId !== employeeId) return false
    const d = parseISO(e.date)
    return isWithinInterval(d, { start, end })
  })
}

function sumAchieved(entries: DailyEntry[], key: ProductKey): number {
  switch (key) {
    case 'liabilities_cs':
      return entries.reduce((s, e) => s + liabilityCurrentSavings(e.liabilities), 0)
    case 'liabilities_cert':
      return entries.reduce((s, e) => s + liabilityCertificates(e.liabilities), 0)
    case 'assets':
      return entries.reduce((s, e) => s + e.assets, 0)
    case 'cards':
      return entries.reduce((s, e) => s + e.cards, 0)
    case 'internet_bank':
      return entries.reduce((s, e) => s + e.internet_bank, 0)
    case 'bank_insurance':
      return entries.reduce((s, e) => s + e.bank_insurance.success, 0)
    case 'ntb':
      return entries.reduce((s, e) => s + e.ntb, 0)
  }
}

function targetForProduct(weekly: WeeklyTargets, key: ProductKey, mult: number): number {
  if (key === 'liabilities_cs') {
    return splitLiabilityWeeklyTarget(weekly.liabilities).cs * mult
  }
  if (key === 'liabilities_cert') {
    return splitLiabilityWeeklyTarget(weekly.liabilities).cert * mult
  }
  return weekly[key] * mult
}

export function calcEmployeePerformance(
  employee: Employee,
  entries: DailyEntry[],
  period: Period,
  ref = new Date()
): EmployeePerformance {
  const filtered = filterEntries(entries, employee.id, period, ref)
  const mult = periodMultiplier(period)
  const products: ProductAchievement[] = SCORING_PRODUCT_KEYS.map(key => {
    const achieved = sumAchieved(filtered, key)
    const target = targetForProduct(employee.targets, key, mult)
    const pct = target > 0 ? Math.min(150, (achieved / target) * 100) : 0
    const weight = PRODUCT_WEIGHTS[key]
    return {
      key,
      label: PRODUCT_LABELS[key],
      achieved,
      target,
      pct,
      weight,
      weightedPct: (pct * weight) / 100
    }
  })
  const totalPct = products.reduce((s, p) => s + p.weightedPct, 0)
  const cls = classificationFromPct(totalPct)
  return {
    employeeId: employee.id,
    employeeName: employee.name,
    period,
    products,
    totalPct,
    classification: cls,
    classificationLabel: classificationLabel(cls),
    visits: filtered.reduce((s, e) => s + e.visits, 0),
    calls: filtered.reduce((s, e) => s + e.calls, 0),
    expectedPct: expectedPctForPeriod(period, ref)
  }
}

export function calcBranchTotals(
  employees: Employee[],
  entries: DailyEntry[],
  period: Period,
  ref = new Date()
): EmployeePerformance & { breakdown: EmployeePerformance[] } {
  const breakdown = employees.filter(e => e.active).map(e => calcEmployeePerformance(e, entries, period, ref))
  const products: ProductAchievement[] = SCORING_PRODUCT_KEYS.map(key => {
    const achieved = breakdown.reduce((s, b) => s + (b.products.find(p => p.key === key)?.achieved ?? 0), 0)
    const target = breakdown.reduce((s, b) => s + (b.products.find(p => p.key === key)?.target ?? 0), 0)
    const pct = target > 0 ? (achieved / target) * 100 : 0
    const weight = PRODUCT_WEIGHTS[key]
    return {
      key,
      label: PRODUCT_LABELS[key],
      achieved,
      target,
      pct,
      weight,
      weightedPct: (pct * weight) / 100
    }
  })
  const totalPct = products.reduce((s, p) => s + p.weightedPct, 0)
  const cls = classificationFromPct(totalPct)
  return {
    employeeId: 'branch',
    employeeName: 'إجمالي الفرع',
    period,
    products,
    totalPct,
    classification: cls,
    classificationLabel: classificationLabel(cls),
    visits: breakdown.reduce((s, b) => s + b.visits, 0),
    calls: breakdown.reduce((s, b) => s + b.calls, 0),
    expectedPct: expectedPctForPeriod(period, ref),
    breakdown
  }
}

export function periodKeyFor(period: Period, ref = new Date()): string {
  const { start } = periodRange(period, ref)
  return format(start, 'yyyy-MM-dd')
}

export function checkAchievements(
  employee: Employee,
  entries: DailyEntry[],
  period: Period,
  existing: Achievement[],
  ref = new Date()
): Achievement[] {
  const perf = calcEmployeePerformance(employee, entries, period, ref)
  const pKey = periodKeyFor(period, ref)
  const newOnes: Achievement[] = []
  for (const p of perf.products) {
    if (p.pct >= 100) {
      const already = existing.some(
        a => a.employeeId === employee.id && a.product === p.key
          && a.period === period && (a.periodKey === pKey || !a.periodKey)
      )
      if (!already) {
        const prevCount = existing.filter(
          a => a.employeeId === employee.id && a.product === p.key
        ).length
        newOnes.push({
          id: `ach-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          employeeId: employee.id,
          product: p.key,
          period,
          periodKey: pKey,
          achievedAt: format(ref, 'yyyy-MM-dd'),
          rewardCount: prevCount + 1
        })
      }
    }
  }
  return newOnes
}

const ALL_PERIODS: Period[] = ['week', 'month', 'quarter', 'year']

export function syncEmployeeAchievements(
  employee: Employee,
  entries: DailyEntry[],
  existing: Achievement[],
  ref = new Date()
): Achievement[] {
  const all: Achievement[] = []
  let acc = [...existing]
  for (const period of ALL_PERIODS) {
    const batch = checkAchievements(employee, entries, period, acc, ref)
    all.push(...batch)
    acc = [...acc, ...batch]
  }
  return all
}

export function syncAllAchievements(
  employees: Employee[],
  entries: DailyEntry[],
  existing: Achievement[],
  ref = new Date()
): Achievement[] {
  const all: Achievement[] = []
  let acc = [...existing]
  for (const emp of employees.filter(e => e.active)) {
    for (const period of ALL_PERIODS) {
      const batch = checkAchievements(emp, entries, period, acc, ref)
      all.push(...batch)
      acc = [...acc, ...batch]
    }
  }
  return all
}

export function processPendingFollowUp(
  pending: PendingItem[],
  entries: DailyEntry[],
  today = format(new Date(), 'yyyy-MM-dd')
): { pending: PendingItem[]; entries: DailyEntry[] } {
  let updatedEntries = [...entries]
  const updatedPending = pending.map(item => {
    if (item.status !== 'pending') return item
    const askDate = item.askedAt ?? addDays(parseISO(item.entryDate), 1).toISOString().slice(0, 10)
    if (today < askDate) return item
    const bizDays = differenceInBusinessDays(parseISO(today), parseISO(item.entryDate))
    if (bizDays > 2) return { ...item, status: 'late' as const }
    return item
  })
  return { pending: updatedPending, entries: updatedEntries }
}

export function formatDateAr(d: string | Date): string {
  const date = typeof d === 'string' ? parseISO(d) : d
  return format(date, 'EEEE d MMMM yyyy', { locale: ar })
}

export function todayISO(): string {
  return format(new Date(), 'yyyy-MM-dd')
}
