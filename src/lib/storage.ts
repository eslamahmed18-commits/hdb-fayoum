import type { AppState, DailyEntry, PendingItem, HistoricalRequest, Achievement, Employee } from '../types'
import { DEFAULT_EMPLOYEES } from '../data/employees'
import {
  syncPipelineFromEntry, refreshPipelineStatus, nextBusinessDay, todayStr
} from './pipeline'

const STORAGE_KEY = 'hdb-fayoum-targets-v1'

function defaultState(): AppState {
  return {
    employees: DEFAULT_EMPLOYEES,
    entries: [],
    pipeline: [],
    pending: [],
    historicalRequests: [],
    achievements: [],
    adminUnlocked: false
  }
}

export function normalizeAppState(parsed: AppState): AppState {
  if (!parsed.employees?.length) parsed.employees = DEFAULT_EMPLOYEES
  parsed.employees = parsed.employees.map(e => ({
    ...e,
    targets: { ...e.targets, internet_bank: 4 }
  }))
  parsed.pipeline = parsed.pipeline ?? []
  parsed.pending = parsed.pending ?? []
  parsed.entries = parsed.entries ?? []
  parsed.historicalRequests = parsed.historicalRequests ?? []
  parsed.achievements = parsed.achievements ?? []
  return migratePipeline(parsed)
}

function migratePipeline(state: AppState): AppState {
  if (state.pipeline?.length) {
    return { ...state, pipeline: refreshPipelineStatus(state.pipeline) }
  }
  let pipeline: AppState['pipeline'] = []
  for (const entry of state.entries) {
    pipeline = syncPipelineFromEntry(entry, pipeline)
  }
  return { ...state, pipeline: refreshPipelineStatus(pipeline) }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState()
    return normalizeAppState(JSON.parse(raw) as AppState)
  } catch {
    return defaultState()
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function uid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function upsertEntry(state: AppState, entry: DailyEntry): AppState {
  const idx = state.entries.findIndex(e => e.employeeId === entry.employeeId && e.date === entry.date)
  const entries = idx >= 0
    ? state.entries.map((e, i) => (i === idx ? entry : e))
    : [...state.entries, entry]
  return { ...state, entries }
}

export function upsertEntryWithPipeline(state: AppState, entry: DailyEntry): AppState {
  const withEntry = upsertEntry(state, entry)
  const pipeline = refreshPipelineStatus(syncPipelineFromEntry(entry, withEntry.pipeline))
  return { ...withEntry, pipeline }
}

export function resolvePipeline(
  state: AppState,
  pipelineId: string,
  action: 'yes' | 'no' | 'cancel',
  reason?: string
): AppState {
  const item = state.pipeline.find(p => p.id === pipelineId)
  if (!item || item.status === 'completed' || item.status === 'cancelled') return state

  if (action === 'cancel') {
    return {
      ...state,
      pipeline: refreshPipelineStatus(state.pipeline.map(p =>
        p.id === pipelineId
          ? { ...p, status: 'cancelled', stage: 'cancelled', cancelReason: reason?.trim() || 'مرفوض' }
          : p
      ))
    }
  }

  if (action === 'no') {
    return {
      ...state,
      pipeline: refreshPipelineStatus(state.pipeline.map(p =>
        p.id === pipelineId ? { ...p, reason: reason?.trim() || p.reason } : p
      ))
    }
  }

  const today = todayStr()
  let entries = state.entries
  let pipeline = state.pipeline.map(p => {
    if (p.id !== pipelineId) return p

    if (p.product === 'loan' && p.stage === 'signed') {
      return {
        ...p,
        stage: 'uploaded' as const,
        status: 'active' as const,
        questionDueDate: nextBusinessDay(today),
        reason: undefined
      }
    }
    if (p.product === 'loan' && p.stage === 'uploaded') {
      return {
        ...p,
        stage: 'completed' as const,
        status: 'completed' as const,
        completedDate: today,
        reason: undefined
      }
    }
    if (p.product === 'card' && p.stage === 'signed') {
      return {
        ...p,
        stage: 'uploaded' as const,
        status: 'active' as const,
        questionDueDate: nextBusinessDay(today),
        reason: undefined
      }
    }
    if (p.product === 'card' && p.stage === 'uploaded') {
      return {
        ...p,
        stage: 'completed' as const,
        status: 'completed' as const,
        completedDate: today,
        reason: undefined
      }
    }
    return p
  })

  const updated = pipeline.find(p => p.id === pipelineId)
  if (updated?.stage === 'completed') {
    const entry = entries.find(e => e.id === updated.entryId)
    if (entry) {
      entries = entries.map(e => {
        if (e.id !== entry.id) return e
        if (updated.product === 'loan') {
          return { ...e, assets: e.assets + (updated.value ?? 0) }
        }
        return { ...e, cards: e.cards + 1 }
      })
    }
  }

  pipeline = refreshPipelineStatus(pipeline)
  return { ...state, entries, pipeline }
}

/** @deprecated */
export function createPendingFromEntry(_entry: DailyEntry): PendingItem[] {
  return []
}

/** @deprecated */
export function resolvePending(
  state: AppState,
  _pendingId?: string,
  _action?: 'yes' | 'no',
  _reason?: string
): AppState {
  return state
}

export function addHistoricalRequest(
  state: AppState,
  req: HistoricalRequest
): AppState {
  return { ...state, historicalRequests: [...state.historicalRequests, req] }
}

export function approveHistorical(
  state: AppState,
  reqId: string,
  approved: boolean,
  note?: string
): AppState {
  const req = state.historicalRequests.find(r => r.id === reqId)
  if (!req) return state
  const updated = state.historicalRequests.map(r =>
    r.id === reqId
      ? { ...r, status: approved ? 'approved' as const : 'rejected' as const, reviewedAt: new Date().toISOString(), reviewNote: note }
      : r
  )
  if (!approved) return { ...state, historicalRequests: updated }
  const entry: DailyEntry = {
    ...req.entry,
    id: uid(),
    createdAt: new Date().toISOString()
  }
  return upsertEntryWithPipeline({ ...state, historicalRequests: updated }, entry)
}

export function updateEmployeeTargets(
  state: AppState,
  employeeId: string,
  targets: Employee['targets']
): AppState {
  return {
    ...state,
    employees: state.employees.map(e =>
      e.id === employeeId ? { ...e, targets: { ...targets, internet_bank: 4 } } : e
    )
  }
}

export function toggleEmployee(
  state: AppState,
  employeeId: string,
  active: boolean
): AppState {
  return {
    ...state,
    employees: state.employees.map(e => (e.id === employeeId ? { ...e, active } : e))
  }
}

export function addEmployee(state: AppState, name: string): AppState {
  const emp: Employee = {
    id: uid(),
    name,
    active: true,
    targets: { liabilities: 250_000, assets: 200_000, cards: 3, internet_bank: 4, bank_insurance: 5_000, ntb: 2 }
  }
  return { ...state, employees: [...state.employees, emp] }
}

export function addAchievements(state: AppState, items: Achievement[]): AppState {
  if (!items.length) return state
  return { ...state, achievements: [...state.achievements, ...items] }
}

export function refreshAllPipeline(state: AppState): AppState {
  return { ...state, pipeline: refreshPipelineStatus(state.pipeline) }
}
