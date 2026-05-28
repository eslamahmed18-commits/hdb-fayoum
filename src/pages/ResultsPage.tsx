import { useState } from 'react'
import clsx from 'clsx'
import { useApp } from '../context/AppContext'
import { calcEmployeePerformance, calcBranchTotals } from '../lib/calculations'
import { ComparisonChart } from '../components/PerformanceCharts'
import type { Period } from '../types'
import { fmtPct } from '../types'
import { Link } from 'react-router-dom'

const PERIODS: { key: Period; label: string; icon: string }[] = [
  { key: 'week', label: 'أسبوعي 📅', icon: '' },
  { key: 'month', label: 'شهري 🗓️', icon: '' },
  { key: 'quarter', label: 'ربع سنوي 📆', icon: '' },
  { key: 'year', label: 'سنوي 📊', icon: '' }
]

export default function ResultsPage() {
  const { state } = useApp()
  const [period, setPeriod] = useState<Period>('week')
  const active = state.employees.filter(e => e.active)
  const perfs = active.map(e => calcEmployeePerformance(e, state.entries, period))
    .sort((a, b) => b.totalPct - a.totalPct)
  const branch = calcBranchTotals(active, state.entries, period)

  return (
    <div className="space-y-4">
      <h2 className="hdb-section-title">📊 نتائج الأعمال</h2>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {PERIODS.map(p => (
          <button
            key={p.key}
            onClick={() => setPeriod(p.key)}
            className={clsx(period === p.key ? 'hdb-tab-active' : 'hdb-tab-inactive')}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Branch total */}
      <div className="hdb-card-premium p-4">
        <h3 className="text-base font-bold text-hdb-gray mb-2">🏦 إجمالي الفرع — {PERIODS.find(p => p.key === period)?.label}</h3>
        <div className="text-3xl font-bold text-hdb-green text-center">{fmtPct(branch.totalPct)}</div>
        <p className="text-center text-sm font-bold text-gray-500 mt-1">
          متوقع: {fmtPct(branch.expectedPct)} | 📞 {branch.calls} | 🚶 {branch.visits}
        </p>
      </div>

      <ComparisonChart data={perfs.map(p => ({ name: p.employeeName, pct: p.totalPct }))} />

      {/* Individual results table */}
      <div className="hdb-card overflow-hidden">
        <div className="bg-hdb-green px-4 py-2">
          <h3 className="text-base font-bold text-white">👥 تفاصيل كل موظف</h3>
        </div>
        <div className="divide-y divide-gray-100">
          {perfs.map(p => (
            <Link
              key={p.employeeId}
              to={`/employee/${p.employeeId}`}
              className="block px-4 py-3 no-underline hover:bg-hdb-bg transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-base font-bold text-hdb-gray">{p.employeeName}</p>
                  <span className={
                    p.classification === 'exceeds' ? 'hdb-badge-exceeds text-xs' :
                    p.classification === 'meets' ? 'hdb-badge-meets text-xs' : 'hdb-badge-develop text-xs'
                  }>
                    {p.classificationLabel}
                  </span>
                </div>
                <div className="text-left">
                  <div className="text-xl font-bold text-hdb-green">{fmtPct(p.totalPct)}</div>
                  <div className="text-xs font-bold text-gray-400">📞{p.calls} 🚶{p.visits}</div>
                </div>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1">
                {p.products.map(prod => (
                  <div key={prod.key} className="text-center bg-hdb-bg rounded-lg py-1">
                    <div className="text-[10px] font-bold text-gray-500 truncate px-1">{prod.label.split(' ')[0]}</div>
                    <div className="text-xs font-bold">{Math.round(prod.pct)}%</div>
                  </div>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
