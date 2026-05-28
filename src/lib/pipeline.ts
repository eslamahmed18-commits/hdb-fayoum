import { addBusinessDays, parseISO, format, isAfter, isEqual, isBefore, differenceInBusinessDays } from 'date-fns'
import type { DailyEntry, PipelineItem } from '../types'
import { uid } from './storage'

export const UPLOAD_DEADLINE_DAYS = 2

export function fmtDate(d: Date): string {
  return format(d, 'yyyy-MM-dd')
}

export function todayStr(): string {
  return fmtDate(new Date())
}

export function nextBusinessDay(from: string): string {
  return fmtDate(addBusinessDays(parseISO(from), 1))
}

export function uploadDeadline(from: string): string {
  return fmtDate(addBusinessDays(parseISO(from), UPLOAD_DEADLINE_DAYS))
}

export function remainingDays(deadline: string, today = todayStr()): number {
  return Math.max(0, differenceInBusinessDays(parseISO(deadline), parseISO(today)))
}

export function createLoanPipelineItem(entry: DailyEntry, value: number): PipelineItem {
  const signedDate = entry.date
  return {
    id: uid(),
    employeeId: entry.employeeId,
    product: 'loan',
    entryId: entry.id,
    signedDate,
    value,
    stage: 'signed',
    status: 'active',
    questionDueDate: nextBusinessDay(signedDate),
    deadlineDate: uploadDeadline(signedDate),
    createdAt: new Date().toISOString()
  }
}

export function createCardPipelineItem(entry: DailyEntry): PipelineItem {
  const signedDate = entry.date
  return {
    id: uid(),
    employeeId: entry.employeeId,
    product: 'card',
    entryId: entry.id,
    signedDate,
    stage: 'signed',
    status: 'active',
    questionDueDate: nextBusinessDay(signedDate),
    deadlineDate: uploadDeadline(signedDate),
    createdAt: new Date().toISOString()
  }
}

export function syncPipelineFromEntry(entry: DailyEntry, pipeline: PipelineItem[]): PipelineItem[] {
  const rest = pipeline.filter(p => p.entryId !== entry.id)
  const forEntry = pipeline.filter(p => p.entryId === entry.id)

  const activeLoans = forEntry.filter(p => p.product === 'loan' && p.status !== 'cancelled')
  const activeCards = forEntry.filter(p => p.product === 'card' && p.status !== 'cancelled')

  const newItems: PipelineItem[] = []
  const loanPerUnit = entry.loanExtra.signedCount > 0
    ? entry.loanExtra.signedValue / entry.loanExtra.signedCount
    : 0

  for (let i = 0; i < entry.loanExtra.signedCount - activeLoans.length; i++) {
    newItems.push(createLoanPipelineItem(entry, loanPerUnit))
  }
  for (let i = 0; i < entry.cardExtra.signedCount - activeCards.length; i++) {
    newItems.push(createCardPipelineItem(entry))
  }

  return [...rest, ...forEntry, ...newItems]
}

export function refreshPipelineStatus(pipeline: PipelineItem[], today = todayStr()): PipelineItem[] {
  const t = parseISO(today)
  return pipeline.map(p => {
    if (p.status === 'completed' || p.status === 'cancelled') return p
    const deadline = parseISO(p.deadlineDate)
    if ((isAfter(t, deadline) || isEqual(t, deadline)) && p.stage !== 'completed') {
      return { ...p, status: 'late' }
    }
    if (p.status === 'late' && isBefore(t, deadline)) return { ...p, status: 'active' }
    return p
  })
}

export function isQuestionDue(item: PipelineItem, today = todayStr()): boolean {
  if (item.status === 'completed' || item.status === 'cancelled') return false
  const t = parseISO(today)
  const due = parseISO(item.questionDueDate)
  return isAfter(t, due) || isEqual(t, due)
}

export function questionLabel(item: PipelineItem): string {
  if (item.product === 'loan' && item.stage === 'signed') {
    return `🏦 هل تم نقل القرض الموقّع بمبلغ ${(item.value ?? 0).toLocaleString('ar-EG')} ج.م إلى مرحلة التحميل؟`
  }
  if (item.product === 'loan' && item.stage === 'uploaded') {
    return `💰 هل تم صرف القرض بمبلغ ${(item.value ?? 0).toLocaleString('ar-EG')} ج.م؟`
  }
  if (item.product === 'card' && item.stage === 'signed') {
    return '💳 هل تم تحميل الكارت الموقّع على البرنامج؟'
  }
  if (item.product === 'card' && item.stage === 'uploaded') {
    return '💳 هل تم إصدار الكارت؟'
  }
  return ''
}

export function stageLabelAr(item: PipelineItem): string {
  if (item.status === 'cancelled') return '❌ ملغي / مرفوض'
  if (item.stage === 'completed') return '✅ مكتمل — دخل التارجت'
  if (item.stage === 'uploaded') {
    return item.product === 'loan' ? '📤 محمّل — بانتظار الصرف' : '📤 محمّل — بانتظار الإصدار'
  }
  if (item.status === 'late') return '⚠️ متأخر'
  return '✍️ موقّع — بانتظار التحميل'
}

export function sumPipelineTarget(
  pipeline: PipelineItem[],
  employeeId: string,
  product: 'loan' | 'card',
  periodStart: string,
  periodEnd: string
): number {
  return pipeline
    .filter(p => {
      if (p.employeeId !== employeeId || p.product !== product || p.stage !== 'completed') return false
      const d = p.completedDate ?? p.signedDate
      return d >= periodStart && d <= periodEnd
    })
    .reduce((s, p) => s + (product === 'loan' ? (p.value ?? 0) : 1), 0)
}
