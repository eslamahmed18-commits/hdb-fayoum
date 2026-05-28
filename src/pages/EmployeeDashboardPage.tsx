import { useParams, Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import clsx from 'clsx'
import { PenLine, History, Trophy, Phone, MapPin, Target, TrendingUp, BarChart3, Lightbulb, ClipboardList, Users } from 'lucide-react'
import { useApp } from '../context/AppContext'
import EmployeeAvatar, { ScoreRing } from '../components/EmployeeAvatar'
import PerformanceCharts from '../components/PerformanceCharts'
import PendingFollowUp from '../components/PendingFollowUp'
import ReminderBanner from '../components/ReminderBanner'
import BackButton from '../components/BackButton'
import PageLogo from '../components/PageLogo'
import EmployeeEntriesLog from '../components/EmployeeEntriesLog'
import InstallAppBanner from '../components/InstallAppBanner'
import { calcEmployeePerformance, todayISO } from '../lib/calculations'
import { getTipsForEmployee, getEncouragement, getStrengths, getWeaknesses } from '../lib/tips'
import type { Period, ProductKey } from '../types'
import { fmtPct, PRODUCT_LABELS, PRODUCT_WEIGHTS } from '../types'

const PERIODS: { key: Period; label: string }[] = [
  { key: 'week', label: '📅 أسبوعي' },
  { key: 'month', label: '🗓️ شهري' },
  { key: 'quarter', label: '📆 ربع سنوي' },
  { key: 'year', label: '📊 سنوي' }
]

type DashTab = 'products' | 'targets' | 'entries' | 'analysis' | 'charts'

const DASH_TABS: { key: DashTab; label: string; icon: typeof Target }[] = [
  { key: 'products', label: 'أداء المنتجات', icon: Target },
  { key: 'targets', label: 'المستهدف', icon: TrendingUp },
  { key: 'entries', label: 'سجل الإدخالات', icon: ClipboardList },
  { key: 'analysis', label: 'تحليل ونصائح', icon: Lightbulb },
  { key: 'charts', label: 'رسوم بيانية', icon: BarChart3 }
]

const PRODUCT_ICONS: Record<ProductKey, string> = {
  liabilities_cs: '💳', liabilities_cert: '📜', assets: '🏦', cards: '💳',
  internet_bank: '📱', bank_insurance: '🛡️', ntb: '👥'
}

export default function EmployeeDashboardPage() {
  const { id } = useParams<{ id: string }>()
  const { state, syncAchievements } = useApp()
  const [period, setPeriod] = useState<Period>('week')
  const [tab, setTab] = useState<DashTab>('products')

  useEffect(() => {
    if (id) syncAchievements(id)
  }, [id, syncAchievements, state.entries])

  const employee = state.employees.find(e => e.id === id)
  if (!employee) {
    return (
      <div className="page-wrap text-center">
        <p className="font-bold text-red-600">الموظف غير موجود</p>
        <BackButton to="/employees" />
      </div>
    )
  }

  const perf = calcEmployeePerformance(employee, state.entries, period)
  const pct = Math.round(perf.totalPct)
  const tips = getTipsForEmployee(perf)
  const encouragement = getEncouragement(perf.totalPct)
  const strengths = getStrengths(perf)
  const weaknesses = getWeaknesses(perf)
  const empAchievements = state.achievements.filter(a => a.employeeId === employee.id)
  const today = todayISO()
  const servedToday = state.entries
    .filter(e => e.employeeId === employee.id && e.date === today)
    .reduce((s, e) => s + (e.customersServed ?? 0), 0)

  return (
    <div className="page-wrap pb-8">
      <BackButton to="/employees" label="تغيير الموظف" />

      <ReminderBanner employeeId={employee.id} />
      <InstallAppBanner />
      <PendingFollowUp employeeId={employee.id} />

      {/* Hero — always visible */}
      <div className="employee-hero">
        <div className="flex items-center gap-4">
          <EmployeeAvatar name={employee.name} size="xl" pct={pct} ring />
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-white truncate">{employee.name}</h1>
            <p className="text-hdb-green font-bold text-sm">بنك التعمير والإسكان — الفيوم</p>
            <span className={
              perf.classification === 'exceeds' ? 'inline-block mt-2 px-3 py-0.5 rounded-full text-xs font-bold bg-green-500/20 text-green-300 border border-green-400/30' :
              perf.classification === 'meets' ? 'inline-block mt-2 px-3 py-0.5 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30' :
              'inline-block mt-2 px-3 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30'
            }>
              {perf.classificationLabel}
            </span>
          </div>
          <ScoreRing pct={pct} size={90} light />
        </div>
        <div className="grid grid-cols-3 gap-2 mt-5">
          <div className="hero-stat">
            <TrendingUp className="w-4 h-4 text-hdb-green mx-auto" />
            <div className="text-lg font-bold text-white">{fmtPct(perf.expectedPct)}</div>
            <div className="text-[10px] font-bold text-white/50">متوقع</div>
          </div>
          <div className="hero-stat">
            <Phone className="w-4 h-4 text-hdb-green mx-auto" />
            <div className="text-lg font-bold text-white">{perf.calls}</div>
            <div className="text-[10px] font-bold text-white/50">مكالمات</div>
          </div>
          <div className="hero-stat">
            <MapPin className="w-4 h-4 text-hdb-green mx-auto" />
            <div className="text-lg font-bold text-white">{perf.visits}</div>
            <div className="text-[10px] font-bold text-white/50">زيارات</div>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between bg-hdb-green/15 border border-hdb-green/30 rounded-xl px-4 py-2.5">
          <span className="flex items-center gap-2 text-sm font-bold text-white">
            <Users className="w-4 h-4 text-hdb-green" /> عملاء تم خدمتهم اليوم
          </span>
          <span className="text-xl font-bold text-hdb-green">{servedToday.toLocaleString('ar-EG')}</span>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-3 gap-3 -mt-4 relative z-10 px-1 mb-4">
        <Link to={`/employee/${id}/entry`} className="quick-action">
          <PenLine className="w-6 h-6 text-hdb-green" />
          <span>إدخال يومي</span>
        </Link>
        <Link to={`/employee/${id}/historical`} className="quick-action">
          <History className="w-6 h-6 text-hdb-green" />
          <span>تاريخي</span>
        </Link>
        <Link to={`/employee/${id}/achievements`} className="quick-action">
          <Trophy className="w-6 h-6 text-hdb-green" />
          <span>إنجازات {empAchievements.length > 0 && `(${empAchievements.length})`}</span>
        </Link>
      </div>

      {/* Period selector */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-3">
        {PERIODS.map(p => (
          <button key={p.key} onClick={() => setPeriod(p.key)}
            className={clsx(period === p.key ? 'hdb-tab-active' : 'hdb-tab-inactive')}>
            {p.label}
          </button>
        ))}
      </div>

      {/* Content tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-3 border-b-2 border-gray-100 mb-4">
        {DASH_TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={clsx('dash-tab', tab === t.key && 'dash-tab-active')}>
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB: Products */}
      {tab === 'products' && (
        <div>
          <PageLogo variant="tab" />
          <div className="grid grid-cols-2 gap-3">
          {perf.products.map(p => (
            <div key={p.key} className="product-mini-card">
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">{PRODUCT_ICONS[p.key]}</span>
                <span className="text-xs font-bold text-gray-400">وزن {PRODUCT_WEIGHTS[p.key]}%</span>
              </div>
              <p className="text-xs font-bold text-gray-600 leading-tight mb-2">{p.label}</p>
              <div className={`text-2xl font-bold ${p.pct >= 100 ? 'text-green-600' : 'text-hdb-gray'}`}>
                {Math.round(p.pct)}% {p.pct >= 100 && '🏆'}
              </div>
              <div className="hdb-progress mt-2">
                <div className="hdb-progress-bar bg-hdb-green" style={{ width: `${Math.min(100, p.pct)}%` }} />
              </div>
              <p className="text-[10px] font-bold text-gray-400 mt-1.5">
                {p.achieved.toLocaleString('ar-EG')} / {p.target.toLocaleString('ar-EG')}
              </p>
            </div>
          ))}
          </div>
        </div>
      )}

      {/* TAB: Targets */}
      {tab === 'targets' && (
        <div>
          <PageLogo variant="tab" />
        <div className="hdb-card p-4">
          <h3 className="hdb-section-title mb-3">🎯 مستهدفك للفترة</h3>
          <p className="text-xs font-bold text-gray-400 mb-3">
            الأرقام × {period === 'week' ? '1' : period === 'month' ? '4' : period === 'quarter' ? '13' : '52'} — {PERIODS.find(p => p.key === period)?.label}
          </p>
          <p className="text-xs font-bold text-hdb-green bg-green-50 rounded-lg p-2 mb-3">
            💰 الإيداعات مقسّمة: جاري/توفير 15% + شهادات 30% = 45% من التقييم
          </p>
          {perf.products.map(p => {
            const pctProd = p.target > 0 ? Math.round((p.achieved / p.target) * 100) : 0
            return (
              <div key={p.key} className="target-row py-3">
                <div>
                  <span className="text-sm font-bold text-hdb-gray">
                    {PRODUCT_ICONS[p.key]} {p.label}
                    <span className="text-xs text-gray-400 mr-1">({p.weight}%)</span>
                  </span>
                  <div className="hdb-progress mt-1.5 w-full">
                    <div className="hdb-progress-bar bg-hdb-green" style={{ width: `${Math.min(100, pctProd)}%` }} />
                  </div>
                </div>
                <div className="text-left mr-3 shrink-0">
                  <div className="text-sm font-bold text-hdb-green">{p.achieved.toLocaleString('ar-EG')}</div>
                  <div className="text-xs text-gray-400 font-bold">/ {p.target.toLocaleString('ar-EG')}</div>
                  <div className="text-xs font-bold text-hdb-gray">{pctProd}%</div>
                </div>
              </div>
            )
          })}
        </div>
        </div>
      )}

      {/* TAB: Entries log */}
      {tab === 'entries' && (
        <div>
          <PageLogo variant="tab" />
          <EmployeeEntriesLog employeeId={employee.id} entries={state.entries} />
        </div>
      )}

      {/* TAB: Analysis */}
      {tab === 'analysis' && (
        <div className="space-y-3">
          <PageLogo variant="tab" />
          {encouragement && <div className="encourage-banner">{encouragement}</div>}
          {strengths.length > 0 && (
            <div className="insight-card insight-green">
              <h4 className="font-bold text-green-800 mb-2">✅ نقاط القوة</h4>
              {strengths.map((s, i) => <p key={i} className="text-sm font-bold text-green-700">{s}</p>)}
            </div>
          )}
          {weaknesses.length > 0 && (
            <div className="insight-card insight-amber">
              <h4 className="font-bold text-amber-800 mb-2">⚠️ نقاط الضعف</h4>
              {weaknesses.map((w, i) => <p key={i} className="text-sm font-bold text-amber-700">{w}</p>)}
            </div>
          )}
          <div className="hdb-card p-4">
            <h3 className="hdb-section-title mb-3">💡 نصائح بنكية مخصصة</h3>
            {tips.map((t, i) => (
              <div key={i} className="tip-row mb-2">
                <span className="text-xl shrink-0">{t.icon}</span>
                <p className="text-sm font-bold text-hdb-gray">{t.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: Charts */}
      {tab === 'charts' && (
        <div>
          <PageLogo variant="tab" />
          <PerformanceCharts perf={perf} />
        </div>
      )}
    </div>
  )
}
