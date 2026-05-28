import { createContext, useContext, useState, useCallback, useEffect, useRef, type ReactNode } from 'react'
import type { AppState, DailyEntry, HistoricalRequest } from '../types'
import {
  loadState, saveState, upsertEntryWithPipeline, resolvePipeline,
  addHistoricalRequest, approveHistorical,
  updateEmployeeTargets, toggleEmployee, addEmployee, addAchievements, uid, refreshAllPipeline
} from '../lib/storage'
import {
  isCloudEnabled, loadInitialState, pushCloudState, subscribeCloud,
  setCloudStatus
} from '../lib/cloudSync'
import { mergeAppStates } from '../lib/stateMerge'
import { syncEmployeeAchievements, syncAllAchievements } from '../lib/calculations'
import type { Employee } from '../types'

interface AppContextValue {
  state: AppState
  ready: boolean
  cloudEnabled: boolean
  refresh: () => void
  saveEntry: (entry: DailyEntry) => void
  resolvePipelineItem: (id: string, action: 'yes' | 'no' | 'cancel', reason?: string) => void
  submitHistorical: (req: Omit<HistoricalRequest, 'id' | 'requestedAt' | 'status'>) => void
  reviewHistorical: (id: string, approved: boolean, note?: string) => void
  setTargets: (employeeId: string, targets: Employee['targets']) => void
  setEmployeeActive: (employeeId: string, active: boolean) => void
  addNewEmployee: (name: string) => void
  unlockAdmin: (password: string) => boolean
  lockAdmin: () => void
  syncAchievements: (employeeId?: string) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => refreshAllPipeline(loadState()))
  const [ready, setReady] = useState(!isCloudEnabled())
  const cloudEnabled = isCloudEnabled()
  const stateRef = useRef(state)
  const pushTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const skipPush = useRef(false)

  stateRef.current = state

  // تحميل من السحابة عند البدء
  useEffect(() => {
    if (!cloudEnabled) return
    setCloudStatus('connecting')
    loadInitialState(refreshAllPipeline(loadState()))
      .then(merged => {
        skipPush.current = true
        setState(refreshAllPipeline(merged))
        saveState(merged)
        setCloudStatus('connected')
        setReady(true)
      })
      .catch(() => {
        setCloudStatus('error')
        setReady(true)
      })
  }, [cloudEnabled])

  // حفظ محلي + سحابة
  useEffect(() => {
    if (!ready) return
    saveState(state)
    if (!cloudEnabled) return
    if (skipPush.current) {
      skipPush.current = false
      return
    }
    if (pushTimer.current) clearTimeout(pushTimer.current)
    pushTimer.current = setTimeout(() => {
      pushCloudState(stateRef.current)
        .then(() => setCloudStatus('connected'))
        .catch(() => setCloudStatus('error'))
    }, 600)
    return () => {
      if (pushTimer.current) clearTimeout(pushTimer.current)
    }
  }, [state, ready, cloudEnabled])

  // استقبال تحديثات من موظفين آخرين
  useEffect(() => {
    if (!cloudEnabled || !ready) return
    const unsub = subscribeCloud(remote => {
      skipPush.current = true
      setState(prev => refreshAllPipeline(mergeAppStates(prev, remote)))
    })
    return () => unsub?.()
  }, [cloudEnabled, ready])

  const refresh = useCallback(() => setState(refreshAllPipeline(loadState())), [])

  const saveEntry = useCallback((entry: DailyEntry) => {
    setState(prev => {
      let next = upsertEntryWithPipeline(prev, entry)
      const emp = next.employees.find(e => e.id === entry.employeeId)
      if (emp) {
        const newAch = syncEmployeeAchievements(emp, next.entries, next.achievements)
        next = addAchievements(next, newAch)
      }
      return next
    })
  }, [])

  const resolvePipelineItem = useCallback((id: string, action: 'yes' | 'no' | 'cancel', reason?: string) => {
    setState(prev => {
      let next = resolvePipeline(prev, id, action, reason)
      const item = prev.pipeline.find(p => p.id === id)
      if (item && action === 'yes') {
        const emp = next.employees.find(e => e.id === item.employeeId)
        if (emp) {
          const newAch = syncEmployeeAchievements(emp, next.entries, next.achievements)
          next = addAchievements(next, newAch)
        }
      }
      return next
    })
  }, [])

  const submitHistorical = useCallback((req: Omit<HistoricalRequest, 'id' | 'requestedAt' | 'status'>) => {
    setState(prev => addHistoricalRequest(prev, {
      ...req,
      id: uid(),
      requestedAt: new Date().toISOString(),
      status: 'pending'
    }))
  }, [])

  const reviewHistorical = useCallback((id: string, approved: boolean, note?: string) => {
    setState(prev => {
      let next = approveHistorical(prev, id, approved, note)
      const newAch = syncAllAchievements(next.employees, next.entries, next.achievements)
      return addAchievements(next, newAch)
    })
  }, [])

  const setTargets = useCallback((employeeId: string, targets: Employee['targets']) => {
    setState(prev => updateEmployeeTargets(prev, employeeId, targets))
  }, [])

  const setEmployeeActive = useCallback((employeeId: string, active: boolean) => {
    setState(prev => toggleEmployee(prev, employeeId, active))
  }, [])

  const addNewEmployee = useCallback((name: string) => {
    setState(prev => addEmployee(prev, name))
  }, [])

  const unlockAdmin = useCallback((password: string) => {
    if (password === '2026') {
      setState(prev => ({ ...prev, adminUnlocked: true }))
      return true
    }
    return false
  }, [])

  const lockAdmin = useCallback(() => {
    setState(prev => ({ ...prev, adminUnlocked: false }))
  }, [])

  const syncAchievements = useCallback((employeeId?: string) => {
    setState(prev => {
      if (employeeId) {
        const emp = prev.employees.find(e => e.id === employeeId)
        if (!emp) return prev
        const newAch = syncEmployeeAchievements(emp, prev.entries, prev.achievements)
        return addAchievements(prev, newAch)
      }
      const newAch = syncAllAchievements(prev.employees, prev.entries, prev.achievements)
      return addAchievements(prev, newAch)
    })
  }, [])

  useEffect(() => {
    if (!ready) return
    setState(prev => {
      const refreshed = refreshAllPipeline(prev)
      const newAch = syncAllAchievements(refreshed.employees, refreshed.entries, refreshed.achievements)
      if (!newAch.length) return refreshed
      return addAchievements(refreshed, newAch)
    })
  }, [ready])

  if (!ready) {
    return (
      <div className="cloud-loading">
        <div className="cloud-loading-card">
          <div className="cloud-loading-spinner" />
          <p className="font-bold text-hdb-gray">جاري تحميل البيانات...</p>
          <p className="text-xs font-bold text-gray-400 mt-1">☁️ مزامنة سحابية</p>
        </div>
      </div>
    )
  }

  return (
    <AppContext.Provider value={{
      state, ready, cloudEnabled, refresh, saveEntry, resolvePipelineItem,
      submitHistorical, reviewHistorical, setTargets, setEmployeeActive,
      addNewEmployee, unlockAdmin, lockAdmin, syncAchievements
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
