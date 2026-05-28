import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Building2, TrendingUp } from 'lucide-react'
import { useApp } from '../context/AppContext'
import EmployeeCard from '../components/EmployeeCard'
import ReminderBanner from '../components/ReminderBanner'
import PendingFollowUp from '../components/PendingFollowUp'
import { calcEmployeePerformance, calcBranchTotals } from '../lib/calculations'
import type { Period } from '../types'
import { fmtPct } from '../types'
import clsx from 'clsx'

const PERIODS: { key: Period; label: string; icon: string }[] = [
  { key: 'week', label: 'أسبوعي', icon: '📅' },
  { key: 'month', label: 'شهري', icon: '🗓️' },
  { key: 'quarter', label: 'ربع سنوي', icon: '📆' },
  { key: 'year', label: 'سنوي', icon: '📊' }
]

export default function HomePage() {
  const { state } = useApp()
  const [period, setPeriod] = useState<Period>('week')
  const activeEmployees = state.employees.filter(e => e.active)
  const branch = calcBranchTotals(activeEmployees, state.entries, period)
  const performances = activeEmployees.map(e => calcEmployeePerformance(e, state.entries, period))

  return (
    <div className="space-y-5">
      <ReminderBanner />

      <PendingFollowUp />

      {/* Branch summary */}
      <div className="hdb-card-premium p-5 bg-gradient-to-bl from-hdb-green/5 to-white">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-hdb-green flex items-center justify-center">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-hdb-gray">🏦 إجمالي الفرع</h2>
            <p className="text-sm font-bold text-hdb-green">فرع الفيوم — بنك التعمير والإسكان</p>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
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

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="bg-white rounded-xl p-4 border border-hdb-green/20 text-center">
            <TrendingUp className="w-6 h-6 text-hdb-green mx-auto mb-1" />
            <div className="text-2xl font-bold text-hdb-green">{fmtPct(branch.totalPct)}</div>
            <div className="text-xs font-bold text-gray-500">المحقق الكلي</div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-hdb-green/20 text-center">
            <div className="text-2xl font-bold text-hdb-gray">{fmtPct(branch.expectedPct)}</div>
            <div className="text-xs font-bold text-gray-500">المتوقع 📈</div>
          </div>
        </div>

        <div className="mt-3">
          <span className={
            branch.classification === 'exceeds' ? 'hdb-badge-exceeds' :
            branch.classification === 'meets' ? 'hdb-badge-meets' : 'hdb-badge-develop'
          }>
            {branch.classificationLabel}
          </span>
        </div>
      </div>

      {/* Employee cards */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="hdb-section-title">👥 كروت الموظفين ({activeEmployees.length})</h2>
          <Link to="/results" className="text-sm font-bold text-hdb-green no-underline">
            📊 كل النتائج
          </Link>
        </div>
        <div className="space-y-3">
          {performances
            .sort((a, b) => b.totalPct - a.totalPct)
            .map(perf => (
              <EmployeeCard key={perf.employeeId} perf={perf} />
            ))}
        </div>
      </div>

      <div className="hdb-card p-4 text-center">
        <p className="text-sm font-bold text-gray-500">
          🗓️ {new Date().toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
        <p className="text-xs text-gray-400 mt-1">5 أيام عمل في الأسبوع | إنترنت بنكي: 4 ثابت للجميع</p>
      </div>
    </div>
  )
}
