import { format } from 'date-fns'
import type { DailyEntry, Employee, PipelineItem, Period } from '../types'
import { filterEntries, periodRange } from './calculations'
import { remainingDays, stageLabelAr } from './pipeline'

export interface PipelineRow {
  id: string
  signedDate: string
  value?: number
  stage: PipelineItem['stage']
  status: PipelineItem['status']
  stageLabel: string
  reason?: string
  cancelReason?: string
  deadlineDate: string
  daysLeft: number
}

export interface EmployeeLoanSummary {
  employeeId: string
  employeeName: string
  signedCount: number
  signedValue: number
  uploadedCount: number
  uploadedValue: number
  completedCount: number
  completedValue: number
  gapCount: number
  gapValue: number
  activeItems: PipelineRow[]
  dailyRows: { date: string; signedCount: number; signedValue: number; uploadedCount: number; completedCount: number }[]
}

export interface EmployeeCardSummary {
  employeeId: string
  employeeName: string
  signedCount: number
  uploadedCount: number
  completedCount: number
  gapCount: number
  activeItems: PipelineRow[]
  dailyRows: { date: string; signedCount: number; uploadedCount: number; completedCount: number }[]
}

export interface InsuranceDailyRow {
  date: string
  nominations: number
  success: number
  failed: number
  failReasons: string
}

export interface EmployeeInsuranceSummary {
  employeeId: string
  employeeName: string
  nominations: number
  success: number
  failed: number
  successRate: number
  failRate: number
  failReasons: string[]
  dailyRows: InsuranceDailyRow[]
  alert: string | null
}

function toRow(p: PipelineItem): PipelineRow {
  return {
    id: p.id,
    signedDate: p.signedDate,
    value: p.value,
    stage: p.stage,
    status: p.status,
    stageLabel: stageLabelAr(p),
    reason: p.reason,
    cancelReason: p.cancelReason,
    deadlineDate: p.deadlineDate,
    daysLeft: p.stage === 'signed' ? remainingDays(p.deadlineDate) : 0
  }
}

export function buildLoanSummaries(
  employees: Employee[],
  pipeline: PipelineItem[],
  period: Period,
  ref = new Date()
): EmployeeLoanSummary[] {
  const { start, end } = periodRange(period, ref)
  const startStr = format(start, 'yyyy-MM-dd')
  const endStr = format(end, 'yyyy-MM-dd')

  return employees.filter(e => e.active).map(emp => {
    const periodItems = pipeline.filter(p =>
      p.employeeId === emp.id &&
      p.product === 'loan' &&
      p.signedDate >= startStr &&
      p.signedDate <= endStr &&
      p.status !== 'cancelled'
    )
    const activeItems = pipeline
      .filter(p =>
        p.employeeId === emp.id &&
        p.product === 'loan' &&
        p.status !== 'completed' &&
        p.status !== 'cancelled'
      )
      .map(toRow)

    const signedCount = periodItems.length
    const signedValue = periodItems.reduce((s, p) => s + (p.value ?? 0), 0)
    const uploadedItems = periodItems.filter(p => p.stage === 'uploaded' || p.stage === 'completed')
    const uploadedCount = uploadedItems.length
    const uploadedValue = uploadedItems.reduce((s, p) => s + (p.value ?? 0), 0)
    const completedItems = periodItems.filter(p => p.stage === 'completed')
    const completedCount = completedItems.length
    const completedValue = completedItems.reduce((s, p) => s + (p.value ?? 0), 0)

    const byDate = new Map<string, { signed: number; signedVal: number; uploaded: number; completed: number }>()
    for (const p of periodItems) {
      const row = byDate.get(p.signedDate) ?? { signed: 0, signedVal: 0, uploaded: 0, completed: 0 }
      row.signed += 1
      row.signedVal += p.value ?? 0
      if (p.stage === 'uploaded' || p.stage === 'completed') row.uploaded += 1
      if (p.stage === 'completed') row.completed += 1
      byDate.set(p.signedDate, row)
    }
    const dailyRows = [...byDate.entries()]
      .map(([date, r]) => ({
        date,
        signedCount: r.signed,
        signedValue: r.signedVal,
        uploadedCount: r.uploaded,
        completedCount: r.completed
      }))
      .sort((a, b) => b.date.localeCompare(a.date))

    return {
      employeeId: emp.id,
      employeeName: emp.name,
      signedCount,
      signedValue,
      uploadedCount,
      uploadedValue,
      completedCount,
      completedValue,
      gapCount: Math.max(0, signedCount - uploadedCount),
      gapValue: Math.max(0, signedValue - uploadedValue),
      activeItems,
      dailyRows
    }
  })
}

export function buildCardSummaries(
  employees: Employee[],
  pipeline: PipelineItem[],
  period: Period,
  ref = new Date()
): EmployeeCardSummary[] {
  const { start, end } = periodRange(period, ref)
  const startStr = format(start, 'yyyy-MM-dd')
  const endStr = format(end, 'yyyy-MM-dd')

  return employees.filter(e => e.active).map(emp => {
    const periodItems = pipeline.filter(p =>
      p.employeeId === emp.id &&
      p.product === 'card' &&
      p.signedDate >= startStr &&
      p.signedDate <= endStr &&
      p.status !== 'cancelled'
    )
    const activeItems = pipeline
      .filter(p =>
        p.employeeId === emp.id &&
        p.product === 'card' &&
        p.status !== 'completed' &&
        p.status !== 'cancelled'
      )
      .map(toRow)

    const signedCount = periodItems.length
    const uploadedCount = periodItems.filter(p => p.stage === 'uploaded' || p.stage === 'completed').length
    const completedCount = periodItems.filter(p => p.stage === 'completed').length

    const byDate = new Map<string, { signed: number; uploaded: number; completed: number }>()
    for (const p of periodItems) {
      const row = byDate.get(p.signedDate) ?? { signed: 0, uploaded: 0, completed: 0 }
      row.signed += 1
      if (p.stage === 'uploaded' || p.stage === 'completed') row.uploaded += 1
      if (p.stage === 'completed') row.completed += 1
      byDate.set(p.signedDate, row)
    }
    const dailyRows = [...byDate.entries()]
      .map(([date, r]) => ({
        date,
        signedCount: r.signed,
        uploadedCount: r.uploaded,
        completedCount: r.completed
      }))
      .sort((a, b) => b.date.localeCompare(a.date))

    return {
      employeeId: emp.id,
      employeeName: emp.name,
      signedCount,
      uploadedCount,
      completedCount,
      gapCount: Math.max(0, signedCount - uploadedCount),
      activeItems,
      dailyRows
    }
  })
}

export function buildInsuranceSummaries(
  employees: Employee[],
  entries: DailyEntry[],
  period: Period
): EmployeeInsuranceSummary[] {
  return employees.filter(e => e.active).map(emp => {
    const filtered = filterEntries(entries, emp.id, period)
    let nominations = 0
    let success = 0
    let failed = 0
    const reasonSet = new Set<string>()

    const dailyRows: InsuranceDailyRow[] = filtered
      .filter(e => e.bank_insurance.nominations > 0 || e.bank_insurance.success > 0 || e.bank_insurance.failed > 0)
      .map(e => {
        nominations += e.bank_insurance.nominations
        success += e.bank_insurance.success
        failed += e.bank_insurance.failed
        if (e.bank_insurance.failReasons.trim()) {
          e.bank_insurance.failReasons.split(/[؛;|\n]/).forEach(r => {
            const t = r.trim()
            if (t) reasonSet.add(t)
          })
        }
        return {
          date: e.date,
          nominations: e.bank_insurance.nominations,
          success: e.bank_insurance.success,
          failed: e.bank_insurance.failed,
          failReasons: e.bank_insurance.failReasons
        }
      })
      .sort((a, b) => b.date.localeCompare(a.date))

    const successRate = nominations > 0 ? (success / nominations) * 100 : 0
    const failRate = nominations > 0 ? (failed / nominations) * 100 : 0

    let alert: string | null = null
    if (nominations >= 3 && success === 0) {
      alert = `⚠️ ${emp.name} رشّح ${nominations} وكلهم فشلوا — غالباً مشكلة في العرض أو الترغيب`
    } else if (nominations >= 5 && successRate < 25) {
      alert = `⚠️ نسبة نجاح منخفضة (${Math.round(successRate)}%) — يحتاج تدريب على عرض التأمين`
    } else if (failed >= 3 && failRate >= 70) {
      alert = `⚠️ ${failed} محاولة فاشلة من ${nominations} — راجع أسباب الفشل`
    }

    return {
      employeeId: emp.id,
      employeeName: emp.name,
      nominations,
      success,
      failed,
      successRate,
      failRate,
      failReasons: [...reasonSet],
      dailyRows,
      alert
    }
  }).sort((a, b) => b.failed - a.failed || b.nominations - a.nominations)
}

export function countOpenPipeline(pipeline: PipelineItem[], product: 'loan' | 'card'): number {
  return pipeline.filter(p =>
    p.product === product &&
    p.status !== 'completed' &&
    p.status !== 'cancelled'
  ).length
}
