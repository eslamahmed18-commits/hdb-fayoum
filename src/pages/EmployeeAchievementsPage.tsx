import { useParams } from 'react-router-dom'
import { useState, useEffect } from 'react'
import clsx from 'clsx'
import { Trophy, Star } from 'lucide-react'
import { useApp } from '../context/AppContext'
import BackButton from '../components/BackButton'
import { productLabel } from '../types'
import type { Period, ProductKey, LegacyProductKey } from '../types'
import { periodKeyFor } from '../lib/calculations'

const PERIOD_TABS: { key: Period; label: string }[] = [
  { key: 'week', label: '📅 أسبوعي' },
  { key: 'month', label: '🗓️ شهري' },
  { key: 'quarter', label: '📆 ربع سنوي' },
  { key: 'year', label: '📊 سنوي' }
]

const PERIOD_LABELS: Record<Period, string> = {
  week: 'أسبوعي', month: 'شهري', quarter: 'ربع سنوي', year: 'سنوي'
}

export default function EmployeeAchievementsPage() {
  const { id } = useParams<{ id: string }>()
  const { state, syncAchievements } = useApp()
  const [period, setPeriod] = useState<Period>('week')

  const employee = state.employees.find(e => e.id === id)

  useEffect(() => {
    if (id) syncAchievements(id)
  }, [id, syncAchievements])

  const currentKey = periodKeyFor(period)
  const achievements = state.achievements
    .filter(a => a.employeeId === id && a.period === period)
    .sort((a, b) => new Date(b.achievedAt).getTime() - new Date(a.achievedAt).getTime())

  const currentPeriodAch = achievements.filter(a => a.periodKey === currentKey || !a.periodKey)
  const pastPeriodAch = achievements.filter(a => a.periodKey && a.periodKey !== currentKey)

  return (
    <div className="page-wrap pb-8">
      <BackButton to={`/employee/${id}`} label="رجوع" />

      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-xl bg-amber-400 flex items-center justify-center shadow-lg">
          <Trophy className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white drop-shadow-sm">🏆 إنجازات {employee?.name}</h2>
          <p className="text-sm font-bold text-white/85">100% في منتج = جائزة 🎁</p>
        </div>
      </div>

      {/* Period tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        {PERIOD_TABS.map(p => (
          <button
            key={p.key}
            onClick={() => setPeriod(p.key)}
            className={clsx(period === p.key ? 'hdb-tab-active' : 'hdb-tab-inactive')}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="hdb-card p-3 mb-4 bg-amber-50 border border-amber-200">
        <p className="text-sm font-bold text-amber-800 text-center">
          {PERIOD_LABELS[period]} الحالي — {currentPeriodAch.length} إنجاز
        </p>
      </div>

      {currentPeriodAch.length === 0 && pastPeriodAch.length === 0 ? (
        <div className="hdb-card p-10 text-center">
          <Star className="w-14 h-14 text-gray-300 mx-auto mb-3" />
          <p className="font-bold text-gray-500">لا توجد إنجازات {PERIOD_LABELS[period]} بعد — استمر! 💪</p>
        </div>
      ) : (
        <div className="space-y-4">
          {currentPeriodAch.length > 0 && (
            <div>
              <h3 className="font-bold text-hdb-gray mb-2 text-sm">✨ الفترة الحالية</h3>
              <div className="space-y-2">
                {currentPeriodAch.map(a => (
                  <AchievementRow key={a.id} a={a} periodLabel={PERIOD_LABELS[a.period]} />
                ))}
              </div>
            </div>
          )}

          {pastPeriodAch.length > 0 && (
            <div>
              <h3 className="font-bold text-gray-500 mb-2 text-sm">📂 فترات سابقة</h3>
              <div className="space-y-2">
                {pastPeriodAch.map(a => (
                  <AchievementRow key={a.id} a={a} periodLabel={PERIOD_LABELS[a.period]} muted />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="hdb-card p-4 mt-4 bg-hdb-bg">
        <h3 className="font-bold text-sm mb-2">📋 نظام الجوائز</h3>
        <ul className="text-xs font-bold text-gray-600 space-y-1">
          <li>🥇 100% في أي منتج = جائزة</li>
          <li>📅 تُحسب لكل فترة: أسبوع / شهر / ربع / سنة</li>
          <li>🎁 كل إنجاز جديد = رقم الجائزة يزيد</li>
        </ul>
      </div>
    </div>
  )
}

function AchievementRow({ a, periodLabel, muted }: {
  a: { id: string; product: ProductKey | LegacyProductKey; period: Period; periodKey?: string; achievedAt: string; rewardCount: number }
  periodLabel: string
  muted?: boolean
}) {
  return (
    <div className={`achievement-card ${muted ? 'opacity-70' : ''}`}>
      <div className="text-3xl">🏆</div>
      <div className="flex-1">
        <p className="font-bold text-hdb-gray">{productLabel(a.product)}</p>
        <p className="text-sm font-bold text-hdb-green">{periodLabel} — 100% ✅</p>
        <p className="text-xs font-bold text-amber-600">
          🎁 الجائزة #{a.rewardCount} | 🗓️ {a.achievedAt}
          {a.periodKey && <span className="text-gray-400"> | فترة {a.periodKey}</span>}
        </p>
      </div>
    </div>
  )
}
