import { useParams } from 'react-router-dom'
import { useState } from 'react'
import clsx from 'clsx'
import { useApp } from '../context/AppContext'
import EmployeeCard, { MiniStat } from '../components/EmployeeCard'
import PerformanceCharts from '../components/PerformanceCharts'
import PendingFollowUp from '../components/PendingFollowUp'
import { calcEmployeePerformance } from '../lib/calculations'
import { getTipsForEmployee, getEncouragement, getStrengths, getWeaknesses } from '../lib/tips'
import type { Period } from '../types'
import { fmtPct, PRODUCT_LABELS, splitLiabilityWeeklyTarget } from '../types'

const PERIODS: { key: Period; label: string; icon: string }[] = [
  { key: 'week', label: 'أسبوعي', icon: '📅' },
  { key: 'month', label: 'شهري', icon: '🗓️' },
  { key: 'quarter', label: 'ربع سنوي', icon: '📆' },
  { key: 'year', label: 'سنوي', icon: '📊' }
]

export default function EmployeePage() {
  const { id } = useParams<{ id: string }>()
  const { state } = useApp()
  const [period, setPeriod] = useState<Period>('week')

  const employee = state.employees.find(e => e.id === id)
  if (!employee) return <p className="text-center font-bold text-red-600">الموظف غير موجود</p>

  const perf = calcEmployeePerformance(employee, state.entries, period)
  const tips = getTipsForEmployee(perf)
  const encouragement = getEncouragement(perf.totalPct)
  const strengths = getStrengths(perf)
  const weaknesses = getWeaknesses(perf)

  return (
    <div className="space-y-4">
      <EmployeeCard perf={perf} compact />

      <div className="flex gap-2 overflow-x-auto pb-1">
        {PERIODS.map(p => (
          <button
            key={p.key}
            onClick={() => setPeriod(p.key)}
            className={clsx(period === p.key ? 'hdb-tab-active' : 'hdb-tab-inactive')}
          >
            {p.icon} {p.label}
          </button>
        ))}
      </div>

      <PendingFollowUp employeeId={employee.id} />

      {/* Products detail */}
      <div className="hdb-card p-4 space-y-3">
        <h3 className="hdb-section-title">📊 تفاصيل المنتجات</h3>
        {perf.products.map(p => (
          <div key={p.key}>
            <div className="flex justify-between text-sm font-bold mb-1">
              <span>{p.label}</span>
              <span className="text-hdb-green">{fmtPct(p.pct)} (وزن {p.weight}%)</span>
            </div>
            <div className="hdb-progress">
              <div
                className="hdb-progress-bar bg-hdb-green"
                style={{ width: `${Math.min(100, p.pct)}%` }}
              />
            </div>
            <div className="text-xs font-bold text-gray-500 mt-0.5">
              {p.achieved.toLocaleString('ar-EG')} / {p.target.toLocaleString('ar-EG')}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <MiniStat label="📞 مكالمات" value={perf.calls} />
        <MiniStat label="🚶 زيارات" value={perf.visits} />
        <MiniStat label="📈 متوقع" value={fmtPct(perf.expectedPct)} />
        <MiniStat label="🎯 محقق" value={fmtPct(perf.totalPct)} />
      </div>

      <PerformanceCharts perf={perf} />

      {/* Tips */}
      {encouragement && (
        <div className="hdb-card p-4 bg-blue-50 border-2 border-blue-200">
          <p className="text-base font-bold text-blue-800">{encouragement}</p>
        </div>
      )}

      {strengths.length > 0 && (
        <div className="hdb-card p-4">
          <h3 className="hdb-section-title mb-2">✅ نقاط القوة</h3>
          {strengths.map((s, i) => (
            <p key={i} className="text-sm font-bold text-green-700 mb-1">{s}</p>
          ))}
        </div>
      )}

      {weaknesses.length > 0 && (
        <div className="hdb-card p-4">
          <h3 className="hdb-section-title mb-2">⚠️ نقاط الضعف</h3>
          {weaknesses.map((w, i) => (
            <p key={i} className="text-sm font-bold text-amber-700 mb-1">{w}</p>
          ))}
        </div>
      )}

      <div className="hdb-card p-4">
        <h3 className="hdb-section-title mb-3">💡 نصائح بنكية مخصصة</h3>
        <div className="space-y-2">
          {tips.map((t, i) => (
            <div key={i} className="flex gap-2 bg-hdb-bg rounded-xl p-3">
              <span className="text-lg">{t.icon}</span>
              <p className="text-sm font-bold text-hdb-gray">{t.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Weekly targets reference */}
      <div className="hdb-card p-4">
        <h3 className="hdb-section-title mb-2">🎯 المستهدف الأسبوعي</h3>
        {Object.entries(employee.targets).map(([key, val]) => {
          const split = key === 'liabilities' ? splitLiabilityWeeklyTarget(val) : null
          return (
          <div key={key}>
            <div className="flex justify-between text-sm font-bold py-1 border-b border-gray-100">
              <span>
                {key === 'liabilities' ? '💰 إيداعات (إجمالي)' : PRODUCT_LABELS[key as keyof typeof PRODUCT_LABELS] ?? key}
              </span>
              <span className="text-hdb-green">{val.toLocaleString('ar-EG')}</span>
            </div>
            {split && (
              <div className="text-xs font-bold text-gray-500 pr-2 pb-1">
                جاري/توفير: {split.cs.toLocaleString('ar-EG')} | شهادات: {split.cert.toLocaleString('ar-EG')}
              </div>
            )}
          </div>
          )
        })}
      </div>
    </div>
  )
}
