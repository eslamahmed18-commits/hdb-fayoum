import { useState } from 'react'
import { AlertTriangle, Ban } from 'lucide-react'
import { useApp } from '../context/AppContext'
import {
  questionLabel, stageLabelAr, remainingDays, UPLOAD_DEADLINE_DAYS
} from '../lib/pipeline'
import type { PipelineItem } from '../types'

export default function PendingFollowUp({ employeeId }: { employeeId?: string }) {
  const { state, resolvePipelineItem } = useApp()
  const [active, setActive] = useState<string | null>(null)
  const [mode, setMode] = useState<'no' | 'cancel' | null>(null)
  const [reason, setReason] = useState('')

  const items = state.pipeline.filter(p =>
    p.status !== 'completed' &&
    p.status !== 'cancelled' &&
    (!employeeId || p.employeeId === employeeId)
  )

  if (!items.length) return null

  // المتأخر والموقّع أولاً ثم المحمّل، والأقدم في الأعلى
  const sorted = [...items].sort((a, b) => {
    if (a.status === 'late' && b.status !== 'late') return -1
    if (b.status === 'late' && a.status !== 'late') return 1
    return a.signedDate.localeCompare(b.signedDate)
  })

  const handleSubmitReason = () => {
    if (!active || !mode) return
    if (!reason.trim()) return
    resolvePipelineItem(active, mode, reason)
    setActive(null)
    setMode(null)
    setReason('')
  }

  return (
    <div className="space-y-3 mb-4">
      <h3 className="hdb-section-title">📌 متابعة وتحديث حالة القروض والكروت</h3>
      <p className="text-xs font-bold text-white/80 bg-black/10 rounded-lg px-3 py-2">
        ⏱️ مهلة التحميل: {UPLOAD_DEADLINE_DAYS} أيام عمل — حدّث الحالة في أي وقت (لا تدخل التارجت إلا بعد الصرف/الإصدار)
      </p>

      {sorted.map(item => (
        <StatusCard
          key={item.id}
          item={item}
          showEmpName={!employeeId}
          empName={state.employees.find(e => e.id === item.employeeId)?.name}
          onYes={() => resolvePipelineItem(item.id, 'yes')}
          onNo={() => { setActive(item.id); setMode('no'); setReason('') }}
          onCancel={() => { setActive(item.id); setMode('cancel'); setReason('') }}
        />
      ))}

      {active && mode && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-4">
          <div className="absolute inset-0 bg-hdb-gray/60" onClick={() => { setActive(null); setMode(null) }} />
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border-2 border-hdb-green/30 p-5">
            <h3 className="text-lg font-bold text-hdb-gray mb-3">
              {mode === 'cancel' ? '🚫 سبب الرفض / الإلغاء' : '📝 ما سبب عدم الإتمام؟'}
            </h3>
            <textarea
              className="hdb-input min-h-[80px] mb-4"
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder={mode === 'cancel' ? 'القرض/الكارت مرفوض لأن...' : 'اكتب السبب...'}
            />
            <button
              className="w-full hdb-btn-primary"
              disabled={!reason.trim()}
              onClick={handleSubmitReason}
            >
              حفظ
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function StatusCard({ item, empName, showEmpName, onYes, onNo, onCancel }: {
  item: PipelineItem
  empName?: string
  showEmpName?: boolean
  onYes: () => void
  onNo: () => void
  onCancel: () => void
}) {
  const isLate = item.status === 'late'
  const daysLeft = item.stage === 'signed' ? remainingDays(item.deadlineDate) : null
  const nextLabel = item.stage === 'signed'
    ? (item.product === 'loan' ? '📤 تم التحميل' : '📤 تم التحميل')
    : (item.product === 'loan' ? '💰 تم الصرف' : '💳 تم الإصدار')

  return (
    <div className={`hdb-card p-4 border-2 ${
      isLate ? 'border-red-400 bg-red-50'
      : item.stage === 'uploaded' ? 'border-blue-300 bg-blue-50'
      : 'border-amber-300 bg-amber-50'
    }`}>
      <div className="flex items-center gap-2 flex-wrap mb-2">
        <span className="text-sm font-bold text-hdb-gray">
          {item.product === 'loan' ? '🏦 قرض' : '💳 كارت'} — {stageLabelAr(item)}
        </span>
        {isLate && (
          <span className="flex items-center gap-1 text-xs bg-red-200 text-red-800 px-2 py-0.5 rounded-full font-bold">
            <AlertTriangle className="w-3 h-3" /> متأخر
          </span>
        )}
        {daysLeft !== null && !isLate && (
          <span className="text-xs bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full font-bold mr-auto">
            مهلة: {daysLeft} {daysLeft === 1 ? 'يوم' : 'أيام'}
          </span>
        )}
      </div>

      {showEmpName && empName && <p className="text-xs font-bold text-gray-500 mb-1">{empName}</p>}
      <p className="text-sm font-bold text-hdb-gray mb-1">{questionLabel(item)}</p>
      <p className="text-xs font-bold text-gray-600 mb-3">
        🗓️ تاريخ التوقيع: {item.signedDate}
        {item.value ? ` | ${item.value.toLocaleString('ar-EG')} ج.م` : ''}
      </p>
      {item.reason && (
        <p className="text-xs bg-white/70 rounded-lg p-2 border border-amber-200 mb-3">
          💬 آخر تعليق: {item.reason}
        </p>
      )}

      <div className="flex gap-2 flex-wrap">
        <button className="flex-1 min-w-[90px] hdb-btn-primary py-2" onClick={onYes}>✅ {nextLabel}</button>
        <button className="flex-1 min-w-[80px] hdb-btn-outline py-2" onClick={onNo}>❌ لسه</button>
        {item.stage === 'signed' && (
          <button
            className="flex-1 min-w-[80px] py-2 rounded-xl border-2 border-red-300 bg-red-50 text-red-700 font-bold text-sm"
            onClick={onCancel}
          >
            <Ban className="w-4 h-4 inline ml-1" /> إلغاء
          </button>
        )}
      </div>
    </div>
  )
}
