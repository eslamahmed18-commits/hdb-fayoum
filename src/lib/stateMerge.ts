import type { AppState, DailyEntry, PipelineItem } from '../types'
import { refreshPipelineStatus } from './pipeline'

const STAGE_RANK: Record<PipelineItem['stage'], number> = {
  signed: 0,
  uploaded: 1,
  completed: 2,
  cancelled: 3
}

function entryKey(e: DailyEntry): string {
  return `${e.employeeId}|${e.date}`
}

function pickPipeline(a: PipelineItem, b: PipelineItem): PipelineItem {
  const ra = STAGE_RANK[a.stage]
  const rb = STAGE_RANK[b.stage]
  if (rb > ra) return b
  if (ra > rb) return a
  return (a.createdAt >= b.createdAt ? a : b)
}

function mergeById<T extends { id: string }>(a: T[], b: T[]): T[] {
  const map = new Map<string, T>()
  for (const x of a) map.set(x.id, x)
  for (const x of b) map.set(x.id, x)
  return [...map.values()]
}

/** دمج حالتين — يحافظ على إدخالات كل الموظفين */
export function mergeAppStates(local: AppState, remote: AppState): AppState {
  const entries = new Map<string, DailyEntry>()
  for (const e of remote.entries) entries.set(entryKey(e), e)
  for (const e of local.entries) {
    const k = entryKey(e)
    const ex = entries.get(k)
    if (!ex || e.createdAt >= ex.createdAt) entries.set(k, e)
  }

  const pipeline = new Map<string, PipelineItem>()
  for (const p of [...remote.pipeline, ...local.pipeline]) {
    const ex = pipeline.get(p.id)
    pipeline.set(p.id, ex ? pickPipeline(ex, p) : p)
  }

  const empMap = new Map<string, AppState['employees'][0]>()
  for (const e of remote.employees) empMap.set(e.id, e)
  for (const e of local.employees) {
    if (!empMap.has(e.id)) empMap.set(e.id, e)
  }

  return refreshAllPipelineMerged({
    employees: [...empMap.values()],
    entries: [...entries.values()],
    pipeline: [...pipeline.values()],
    pending: [],
    historicalRequests: mergeById(remote.historicalRequests, local.historicalRequests),
    achievements: mergeById(remote.achievements, local.achievements),
    adminUnlocked: false
  })
}

function refreshAllPipelineMerged(partial: Omit<AppState, 'pipeline'> & { pipeline: PipelineItem[] }): AppState {
  return {
    ...partial,
    pipeline: refreshPipelineStatus(partial.pipeline)
  }
}

export function stripForCloud(state: AppState): AppState {
  return { ...state, adminUnlocked: false }
}
