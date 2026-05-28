import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { ChevronLeft, Phone, MapPin } from 'lucide-react'
import type { EmployeePerformance } from '../types'
import { fmtPct, fmtNum } from '../types'

interface EmployeeCardProps {
  perf: EmployeePerformance
  compact?: boolean
}

function badgeClass(c: EmployeePerformance['classification']) {
  if (c === 'exceeds') return 'hdb-badge-exceeds'
  if (c === 'meets') return 'hdb-badge-meets'
  return 'hdb-badge-develop'
}

function progressColor(pct: number) {
  if (pct >= 81) return 'bg-hdb-green'
  if (pct >= 51) return 'bg-blue-500'
  return 'bg-amber-500'
}

export default function EmployeeCard({ perf, compact }: EmployeeCardProps) {
  const pct = Math.round(perf.totalPct)

  return (
    <Link
      to={`/employee/${perf.employeeId}`}
      className="hdb-card-premium block no-underline text-inherit"
    >
      <div className="bg-gradient-to-l from-hdb-green/10 to-transparent px-4 py-3 border-b border-hdb-green/10">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-hdb-gray">{perf.employeeName}</h3>
            <span className={badgeClass(perf.classification)}>{perf.classificationLabel}</span>
          </div>
          <div className="text-left">
            <div className="text-2xl font-bold text-hdb-green">{fmtPct(pct)}</div>
            <div className="text-xs font-bold text-gray-500">المحقق الكلي</div>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div>
          <div className="flex justify-between text-sm font-bold mb-1">
            <span>التقدم</span>
            <span className="text-hdb-green">{fmtPct(pct)} / {fmtPct(perf.expectedPct)} متوقع</span>
          </div>
          <div className="hdb-progress">
            <div
              className={clsx('hdb-progress-bar', progressColor(pct))}
              style={{ width: `${Math.min(100, pct)}%` }}
            />
          </div>
        </div>

        {!compact && (
          <>
            <div className="grid grid-cols-3 gap-2">
              {perf.products.slice(0, 6).map(p => (
                <div key={p.key} className="bg-hdb-bg rounded-lg p-2 text-center">
                  <div className="text-xs font-bold text-gray-500 truncate">{p.label.split(' ')[0]}</div>
                  <div className="text-sm font-bold text-hdb-gray">{Math.round(p.pct)}%</div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-4 text-sm font-bold text-hdb-gray-light">
              <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {perf.calls} مكالمة</span>
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {perf.visits} زيارة</span>
            </div>
          </>
        )}

        <div className="flex items-center justify-between text-hdb-green font-bold text-sm">
          <span>عرض التفاصيل</span>
          <ChevronLeft className="w-4 h-4" />
        </div>
      </div>
    </Link>
  )
}

export function MiniStat({ label, value, unit }: { label: string; value: number | string; unit?: string }) {
  return (
    <div className="bg-hdb-bg rounded-xl p-3 text-center">
      <div className="text-xs font-bold text-gray-500 mb-1">{label}</div>
      <div className="text-base font-bold text-hdb-gray">
        {typeof value === 'number' ? fmtNum(value) : value}
        {unit && <span className="text-xs text-gray-500 mr-1">{unit}</span>}
      </div>
    </div>
  )
}
