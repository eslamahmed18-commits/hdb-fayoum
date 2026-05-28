import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { AppState } from '../types'
import { mergeAppStates, stripForCloud } from './stateMerge'
import { normalizeAppState } from './storage'

const BRANCH_ID = 'fayoum-hdb'
const DEVICE_KEY = 'hdb-device-id'

export function isCloudEnabled(): boolean {
  return !!(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY)
}

function getClient(): SupabaseClient {
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) throw new Error('Supabase not configured')
  return createClient(url, key)
}

export function getDeviceId(): string {
  let id = localStorage.getItem(DEVICE_KEY)
  if (!id) {
    id = `dev-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
    localStorage.setItem(DEVICE_KEY, id)
  }
  return id
}

interface CloudRow {
  id: string
  data: AppState
  updated_at: string
  updated_by: string | null
}

export async function fetchCloudState(): Promise<AppState | null> {
  if (!isCloudEnabled()) return null
  const supabase = getClient()
  const { data, error } = await supabase
    .from('branch_state')
    .select('data, updated_at')
    .eq('id', BRANCH_ID)
    .maybeSingle()

  if (error) throw error
  if (!data?.data) return null
  return normalizeAppState(data.data as AppState)
}

export async function pushCloudState(state: AppState): Promise<void> {
  if (!isCloudEnabled()) return
  const supabase = getClient()
  const payload = stripForCloud(state)
  const { error } = await supabase.from('branch_state').upsert({
    id: BRANCH_ID,
    data: payload,
    updated_at: new Date().toISOString(),
    updated_by: getDeviceId()
  })
  if (error) throw error
}

export async function loadInitialState(localState: AppState): Promise<AppState> {
  if (!isCloudEnabled()) return localState
  try {
    const remote = await fetchCloudState()
    if (!remote) {
      await pushCloudState(localState)
      return localState
    }
    return mergeAppStates(localState, remote)
  } catch (e) {
    console.warn('Cloud load failed, using local', e)
    return localState
  }
}

export function subscribeCloud(onRemote: (state: AppState) => void): (() => void) | null {
  if (!isCloudEnabled()) return null
  const supabase = getClient()
  const myDevice = getDeviceId()

  const channel = supabase
    .channel('branch-state-live')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'branch_state', filter: `id=eq.${BRANCH_ID}` },
      async payload => {
        const row = payload.new as CloudRow | undefined
        if (!row?.data) return
        if (row.updated_by === myDevice) return
        onRemote(normalizeAppState(row.data))
      }
    )
    .subscribe()

  return () => {
    supabase.removeChannel(channel)
  }
}

export type CloudStatus = 'offline' | 'connecting' | 'connected' | 'error'

let lastStatus: CloudStatus = isCloudEnabled() ? 'connecting' : 'offline'
const listeners = new Set<(s: CloudStatus) => void>()

export function getCloudStatus(): CloudStatus {
  return lastStatus
}

export function setCloudStatus(s: CloudStatus): void {
  lastStatus = s
  listeners.forEach(fn => fn(s))
}

export function onCloudStatus(fn: (s: CloudStatus) => void): () => void {
  listeners.add(fn)
  fn(lastStatus)
  return () => listeners.delete(fn)
}
