import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import EmployeeAvatar from '../components/EmployeeAvatar'
import { calcEmployeePerformance } from '../lib/calculations'
import { fmtPct } from '../types'
import BackButton from '../components/BackButton'

export default function EmployeeSelectPage() {
  const { state } = useApp()
  const nav = useNavigate()
  const active = state.employees.filter(e => e.active)

  return (
    <div className="page-wrap">
      <BackButton to="/" label="رجوع" />

      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-white drop-shadow-sm">👤 اختر الموظف</h2>
        <p className="text-sm font-bold text-white/85 mt-1">اضغط على اسمك للدخول</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {active.map(emp => {
          const perf = calcEmployeePerformance(emp, state.entries, 'week')
          const pct = Math.round(perf.totalPct)
          return (
            <button
              key={emp.id}
              className="employee-pick-card"
              onClick={() => nav(`/employee/${emp.id}`)}
            >
              <EmployeeAvatar name={emp.name} size="lg" pct={pct} />
              <p className="font-bold text-hdb-gray text-base mt-3 leading-tight">{emp.name}</p>
              <p className={`text-sm font-bold mt-1 ${pct >= 81 ? 'text-green-600' : pct >= 51 ? 'text-blue-600' : 'text-amber-600'}`}>
                {fmtPct(pct)}
              </p>
              <span className="text-xs font-bold text-gray-400 mt-1">{perf.classificationLabel}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
