import clsx from 'clsx'
import { AlertTriangle, CheckCircle, Clock } from 'lucide-react'
import EmployeeAvatar from '../../components/EmployeeAvatar'
import type { EmployeeLoanSummary, EmployeeCardSummary, PipelineRow } from '../../lib/adminTracking'

function PipelineBlock({ items }: { items: PipelineRow[] }) {
  if (!items.length) return null
  return (
    <div className="mt-3 space-y-2">
      <p className="text-xs font-bold text-amber-700">⏳ ملفات نشطة / بانتظار الإجراء</p>
      {items.map(p => (
        <div
          key={p.id}
          className={clsx(
            'rounded-xl p-3 text-sm font-bold border-2',
            p.status === 'late' ? 'bg-red-50 border-red-300 text-red-800' :
            p.stage === 'uploaded' ? 'bg-blue-50 border-blue-200 text-blue-900' :
            'bg-amber-50 border-amber-200 text-amber-900'
          )}
        >
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            {p.status === 'late' ? <AlertTriangle className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
            <span>{p.stageLabel}</span>
            {p.status === 'late' && <span className="text-xs bg-red-200 px-2 py-0.5 rounded-full">متأخر</span>}
            {p.stage === 'signed' && p.daysLeft >= 0 && (
              <span className="text-xs bg-amber-200 px-2 py-0.5 rounded-full mr-auto">
                مهلة: {p.daysLeft} {p.daysLeft === 1 ? 'يوم' : 'أيام'}
              </span>
            )}
          </div>
          <p className="text-xs opacity-80">
            🗓️ {p.signedDate}
            {p.value ? ` | ${p.value.toLocaleString('ar-EG')} ج.م` : ''}
          </p>
          {p.reason && (
            <p className="mt-2 text-xs bg-white/70 rounded-lg p-2 border border-amber-200">
              💬 تعليق الموظف: {p.reason}
            </p>
          )}
          {p.cancelReason && (
            <p className="mt-2 text-xs bg-red-100 rounded-lg p-2 border border-red-200">
              🚫 سبب الإلغاء: {p.cancelReason}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}

export function AdminLoansTab({ summaries }: { summaries: EmployeeLoanSummary[] }) {
  const withActivity = summaries.filter(s =>
    s.signedCount > 0 || s.activeItems.length > 0
  )

  if (!withActivity.length) {
    return <Empty msg="لا توجد قروض موقعة في هذه الفترة" />
  }

  return (
    <div className="space-y-4">
      <p className="text-sm font-bold text-white/90 bg-black/10 rounded-xl p-3">
        🏦 متابعة القروض — موقّعة → محمّلة → مصروفة (التارجت = المصروف فقط)
      </p>
      {withActivity.map(s => (
        <div key={s.employeeId} className="hdb-card p-4">
          <div className="flex items-center gap-3 mb-3">
            <EmployeeAvatar name={s.employeeName} size="sm" />
            <p className="font-bold text-hdb-gray flex-1">{s.employeeName}</p>
            {s.gapCount === 0 && s.signedCount > 0 && s.completedCount === s.signedCount && (
              <span className="text-xs font-bold text-green-700 bg-green-50 px-2 py-1 rounded-full flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> مكتمل
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <StatBox label="✍️ موقّعة" value={s.signedCount} sub={s.signedValue.toLocaleString('ar-EG') + ' ج.م'} />
            <StatBox label="📤 محمّلة" value={s.uploadedCount} highlight sub={s.uploadedValue.toLocaleString('ar-EG') + ' ج.م'} />
            <StatBox label="✅ مصروفة (تارجت)" value={s.completedCount} highlight sub={s.completedValue.toLocaleString('ar-EG') + ' ج.م'} />
            <StatBox label="⚠️ متبقي" value={s.gapCount} warn={s.gapCount > 0} sub={s.gapValue > 0 ? s.gapValue.toLocaleString('ar-EG') + ' ج.م' : undefined} />
          </div>

          <PipelineBlock items={s.activeItems} />

          {s.dailyRows.length > 0 && (
            <details className="mt-3">
              <summary className="text-xs font-bold text-hdb-green cursor-pointer">📋 تفاصيل يومية ({s.dailyRows.length})</summary>
              <div className="mt-2 space-y-1 max-h-40 overflow-y-auto">
                {s.dailyRows.map(r => (
                  <div key={r.date} className="text-xs font-bold text-gray-600 bg-gray-50 rounded-lg p-2 flex justify-between gap-2">
                    <span>🗓️ {r.date}</span>
                    <span className="text-left">موقّع {r.signedCount} → محمّل {r.uploadedCount} → مصروف {r.completedCount}</span>
                  </div>
                ))}
              </div>
            </details>
          )}
        </div>
      ))}
    </div>
  )
}

export function AdminCardsTab({ summaries }: { summaries: EmployeeCardSummary[] }) {
  const withActivity = summaries.filter(s => s.signedCount > 0 || s.activeItems.length > 0)

  if (!withActivity.length) {
    return <Empty msg="لا توجد كروت موقعة في هذه الفترة" />
  }

  return (
    <div className="space-y-4">
      <p className="text-sm font-bold text-white/90 bg-black/10 rounded-xl p-3">
        💳 متابعة الكروت — موقّعة → محمّلة → مصدرة (التارجت = المصدرة فقط)
      </p>
      {withActivity.map(s => (
        <div key={s.employeeId} className="hdb-card p-4">
          <div className="flex items-center gap-3 mb-3">
            <EmployeeAvatar name={s.employeeName} size="sm" />
            <p className="font-bold text-hdb-gray flex-1">{s.employeeName}</p>
            {s.gapCount === 0 && s.signedCount > 0 && s.completedCount === s.signedCount && (
              <span className="text-xs font-bold text-green-700 bg-green-50 px-2 py-1 rounded-full">✅ مكتمل</span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <StatBox label="✍️ موقّعة" value={s.signedCount} />
            <StatBox label="📤 محمّلة" value={s.uploadedCount} highlight />
            <StatBox label="✅ مصدرة (تارجت)" value={s.completedCount} highlight />
            <StatBox label="⚠️ متبقي" value={s.gapCount} warn={s.gapCount > 0} />
          </div>

          <PipelineBlock items={s.activeItems} />

          {s.dailyRows.length > 0 && (
            <details className="mt-3">
              <summary className="text-xs font-bold text-hdb-green cursor-pointer">📋 تفاصيل يومية</summary>
              <div className="mt-2 space-y-1 max-h-40 overflow-y-auto">
                {s.dailyRows.map(r => (
                  <div key={r.date} className="text-xs font-bold text-gray-600 bg-gray-50 rounded-lg p-2 flex justify-between">
                    <span>🗓️ {r.date}</span>
                    <span>موقّع {r.signedCount} → محمّل {r.uploadedCount} → مصدر {r.completedCount}</span>
                  </div>
                ))}
              </div>
            </details>
          )}
        </div>
      ))}
    </div>
  )
}

function StatBox({ label, value, sub, highlight, warn }: {
  label: string; value: string | number; sub?: string; highlight?: boolean; warn?: boolean
}) {
  return (
    <div className={clsx(
      'rounded-xl p-3 text-center border-2',
      warn ? 'bg-red-50 border-red-200' : highlight ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-100'
    )}>
      <div className="text-[10px] font-bold text-gray-500 mb-1">{label}</div>
      <div className={clsx('text-lg font-bold', warn ? 'text-red-700' : highlight ? 'text-green-700' : 'text-hdb-gray')}>
        {value}
      </div>
      {sub && <div className="text-[10px] font-bold text-gray-500 mt-0.5">{sub}</div>}
    </div>
  )
}

function Empty({ msg }: { msg: string }) {
  return (
    <div className="hdb-card p-10 text-center">
      <p className="font-bold text-gray-500">{msg}</p>
    </div>
  )
}
