import { useState } from 'react'
import { AlertTriangle, Clock, Ban } from 'lucide-react'
import { useApp } from '../context/AppContext'
import {
  isQuestionDue, questionLabel, stageLabelAr, remainingDays, UPLOAD_DEADLINE_DAYS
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

  const dueItems = items.filter(p => isQuestionDue(p))
  const waitingItems = items.filter(p => !isQuestionDue(p))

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
      <h3 className="hdb-section-title">📌 متابعة القروض والكروت الموقّعة</h3>
      <p className="text-xs font-bold text-white/80 bg-black/10 rounded-lg px-3 py-2">
        ⏱️ مهلة التحميل: {UPLOAD_DEADLINE_DAYS} أيام عمل — لا تدخل في التارجت إلا بعد الصرف/الإصدار
      </p>

      {dueItems.map(item => (
        <QuestionCard
          key={item.id}
          item={item}
          showEmpName={!employeeId}
          empName={state.employees.find(e => e.id === item.employeeId)?.name}
          onYes={() => resolvePipelineItem(item.id, 'yes')}
          onNo={() => { setActive(item.id); setMode('no'); setReason('') }}
          onCancel={() => { setActive(item.id); setMode('cancel'); setReason('') }}
        />
      ))}

      {waitingItems.map(item => (
        <WaitingCard
          key={item.id}
          item={item}
          showEmpName={!employeeId}
          empName={state.employees.find(e => e.id === item.employeeId)?.name}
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

function QuestionCard({ item, empName, showEmpName, onYes, onNo, onCancel }: {
  item: PipelineItem
  empName?: string
  showEmpName?: boolean
  onYes: () => void
  onNo: () => void
  onCancel: () => void
}) {
  return (
    <div className={`hdb-card p-4 border-2 ${item.status === 'late' ? 'border-red-400 bg-red-50' : 'border-amber-300 bg-amber-50'}`}>
      {item.status === 'late' && (
        <div className="flex items-center gap-2 text-red-700 font-bold text-sm mb-2">
          <AlertTriangle className="w-4 h-4" />
          ⚠️ متأخر — تجاوز مهلة {UPLOAD_DEADLINE_DAYS} أيام عمل!
        </div>
      )}
      {showEmpName && empName && <p className="text-xs font-bold text-gray-500 mb-1">{empName}</p>}
      <p className="text-base font-bold text-hdb-gray mb-1">{questionLabel(item)}</p>
      <p className="text-sm font-bold text-gray-600 mb-3">
        🗓️ تاريخ التوقيع: {item.signedDate} | {stageLabelAr(item)}
      </p>
      {item.reason && (
        <p className="text-xs bg-white/70 rounded-lg p-2 border border-amber-200 mb-3">
          💬 آخر تعليق: {item.reason}
        </p>
      )}
      <div className="flex gap-2 flex-wrap">
        <button className="flex-1 min-w-[80px] hdb-btn-primary py-2" onClick={onYes}>✅ نعم</button>
        <button className="flex-1 min-w-[80px] hdb-btn-outline py-2" onClick={onNo}>❌ لا</button>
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

function WaitingCard({ item, empName, showEmpName }: { item: PipelineItem; empName?: string; showEmpName?: boolean }) {
  const daysLeft = item.stage === 'signed' ? remainingDays(item.deadlineDate) : null
  return (
    <div className="hdb-card p-4 border-2 border-blue-200 bg-blue-50">
      <div className="flex items-center gap-2 text-blue-800 font-bold text-sm mb-2">
        <Clock className="w-4 h-4" />
        {item.stage === 'signed'
          ? (item.product === 'loan' ? '🏦 قرض موقّع' : '💳 كارت موقّع')
          : (item.product === 'loan' ? '📤 قرض محمّل' : '📤 كارت محمّل')}
        {daysLeft !== null && (
          <span className="text-xs bg-blue-200 px-2 py-0.5 rounded-full mr-auto">
            مهلة التحميل: {daysLeft} {daysLeft === 1 ? 'يوم' : 'أيام'}
          </span>
        )}
      </div>
      {showEmpName && empName && <p className="text-xs font-bold text-gray-500">{empName}</p>}
      <p className="text-sm font-bold text-hdb-gray">
        {item.product === 'loan'
          ? `مبلغ ${(item.value ?? 0).toLocaleString('ar-EG')} ج.م — ${stageLabelAr(item)}`
          : stageLabelAr(item)}
      </p>
      <p className="text-xs text-gray-600 mt-1">
        🗓️ {item.signedDate} — {item.stage === 'signed' ? 'سؤال التحميل يظهر غداً (يوم عمل)' : 'سؤال الصرف/الإصدار يظهر غداً'}
      </p>
    </div>
  )
}
