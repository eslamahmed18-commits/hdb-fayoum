import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import clsx from 'clsx'
import {
  Shield, Lock, BarChart3, Users, Target, ClipboardCheck,
  Trophy, Building2, TrendingUp, FileText, PieChart, Landmark, CreditCard, ShieldAlert
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { calcEmployeePerformance, calcBranchTotals, todayISO } from '../lib/calculations'
import { getAdminAnalysis, getTipsForEmployee } from '../lib/tips'
import {
  buildLoanSummaries, buildCardSummaries, buildInsuranceSummaries, countOpenPipeline
} from '../lib/adminTracking'
import AdminCharts from '../components/AdminCharts'
import { AdminLoansTab, AdminCardsTab } from '../components/admin/AdminLoansCardsTab'
import { AdminInsuranceTab } from '../components/admin/AdminInsuranceTab'
import { ComparisonChart } from '../components/PerformanceCharts'
import { LOGO_URL } from '../lib/branding'
import PageLogo from '../components/PageLogo'
import ConfirmDialog from '../components/ConfirmDialog'
import BackButton from '../components/BackButton'
import EmployeeAvatar, { ScoreRing } from '../components/EmployeeAvatar'
import type { Period, WeeklyTargets } from '../types'
import { fmtPct, PRODUCT_LABELS, PRODUCT_WEIGHTS, splitLiabilityWeeklyTarget } from '../types'

const TARGET_FIELDS: { key: keyof WeeklyTargets; label: string; weightLabel?: string }[] = [
  { key: 'liabilities', label: 'إيداعات (إجمالي أسبوعي)', weightLabel: '45% (15% جاري/توفير + 30% شهادات)' },
  { key: 'assets', label: PRODUCT_LABELS.assets, weightLabel: `${PRODUCT_WEIGHTS.assets}%` },
  { key: 'cards', label: PRODUCT_LABELS.cards, weightLabel: `${PRODUCT_WEIGHTS.cards}%` },
  { key: 'internet_bank', label: PRODUCT_LABELS.internet_bank, weightLabel: `${PRODUCT_WEIGHTS.internet_bank}%` },
  { key: 'bank_insurance', label: PRODUCT_LABELS.bank_insurance, weightLabel: `${PRODUCT_WEIGHTS.bank_insurance}%` },
  { key: 'ntb', label: PRODUCT_LABELS.ntb, weightLabel: `${PRODUCT_WEIGHTS.ntb}%` }
]

type AdminTab = 'overview' | 'charts' | 'analytics' | 'employees' | 'targets' | 'approvals' | 'loans' | 'cards' | 'insurance'

const TABS: { key: AdminTab; label: string; icon: typeof Shield; badge?: number }[] = [
  { key: 'overview', label: 'نظرة عامة', icon: Building2 },
  { key: 'charts', label: 'رسوم بيانية', icon: PieChart },
  { key: 'loans', label: 'القروض', icon: Landmark },
  { key: 'cards', label: 'الكروت', icon: CreditCard },
  { key: 'insurance', label: 'التأمين', icon: ShieldAlert },
  { key: 'analytics', label: 'تحليل', icon: BarChart3 },
  { key: 'employees', label: 'موظفين', icon: Users },
  { key: 'targets', label: 'مستهدفات', icon: Target },
  { key: 'approvals', label: 'اعتمادات', icon: ClipboardCheck }
]

export default function AdminPage() {
  const {
    state, unlockAdmin, lockAdmin, setTargets,
    setEmployeeActive, addNewEmployee, reviewHistorical
  } = useApp()
  const nav = useNavigate()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [period, setPeriod] = useState<Period>('week')
  const [tab, setTab] = useState<AdminTab>('overview')
  const [selectedEmp, setSelectedEmp] = useState<string | null>(null)
  const [newName, setNewName] = useState('')
  const [confirmDeactivate, setConfirmDeactivate] = useState<string | null>(null)
  const [targetEdits, setTargetEdits] = useState<Record<string, number>>({})

  const handleLogin = () => {
    if (unlockAdmin(password)) { setError(''); setPassword('') }
    else setError('❌ كلمة المرور غير صحيحة')
  }

  const handleLogout = () => {
    lockAdmin()
    nav('/')
  }

  if (!state.adminUnlocked) {
    return (
      <div className="admin-login-screen">
        <div className="admin-login-bg" />
        <div className="relative z-10 min-h-dvh flex flex-col px-5 py-6">
          <BackButton to="/" label="رجوع للرئيسية" dark />

          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="admin-login-card">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-hdb-gray to-slate-800 flex items-center justify-center mx-auto mb-5 shadow-xl">
                <Shield className="w-10 h-10 text-hdb-green" />
              </div>
              <h2 className="text-xl font-bold text-hdb-gray text-center mb-1">🔐 لوحة الإدارة</h2>
              <p className="text-sm font-bold text-gray-500 text-center mb-6">فرع الفيوم — للعرض على المدير العام</p>

              <input
                type="password"
                className="hdb-input mb-3 text-center text-lg"
                placeholder="••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
              />
              {error && <p className="text-red-600 font-bold text-sm text-center mb-2">{error}</p>}
              <button className="w-full admin-btn-gold py-4" onClick={handleLogin}>
                <Lock className="w-5 h-5" /> دخول الإدارة
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const active = state.employees.filter(e => e.active)
  const perfs = active.map(e => calcEmployeePerformance(e, state.entries, period))
    .sort((a, b) => b.totalPct - a.totalPct)
  const branch = calcBranchTotals(active, state.entries, period)
  const top3 = perfs.slice(0, 3)
  const bottom3 = [...perfs].sort((a, b) => a.totalPct - b.totalPct).slice(0, 3)
  const selectedPerf = selectedEmp ? perfs.find(p => p.employeeId === selectedEmp) : null
  const selectedEmployee = selectedEmp ? state.employees.find(e => e.id === selectedEmp) : null
  const pendingHistorical = state.historicalRequests.filter(r => r.status === 'pending')
  const loanSummaries = buildLoanSummaries(active, state.pipeline, period)
  const cardSummaries = buildCardSummaries(active, state.pipeline, period)
  const insuranceSummaries = buildInsuranceSummaries(active, state.entries, period)
  const loanPendingCount = countOpenPipeline(state.pipeline, 'loan')
  const cardPendingCount = countOpenPipeline(state.pipeline, 'card')
  const insuranceAlertCount = insuranceSummaries.filter(s => s.alert).length

  const today = todayISO()
  const servedByEmp = active
    .map(emp => ({
      id: emp.id,
      name: emp.name,
      count: state.entries
        .filter(e => e.employeeId === emp.id && e.date === today)
        .reduce((s, e) => s + (e.customersServed ?? 0), 0)
    }))
    .sort((a, b) => b.count - a.count)
  const totalServedToday = servedByEmp.reduce((s, e) => s + e.count, 0)

  const tabsWithBadges = TABS.map(t => ({
    ...t,
    badge:
      t.key === 'approvals' ? pendingHistorical.length :
      t.key === 'loans' ? loanPendingCount :
      t.key === 'cards' ? cardPendingCount :
      t.key === 'insurance' ? insuranceAlertCount : undefined
  }))

  return (
    <div className="admin-shell">
      {/* Premium header */}
      <div className="admin-header">
        <div className="flex items-center justify-between mb-4">
          <BackButton to="/" label="خروج" onClick={handleLogout} dark />
          <span className="inline-flex items-center bg-white rounded-lg px-2 py-1 shadow-sm">
            <img src={LOGO_URL} alt="بنك التعمير والإسكان" className="h-8 w-auto object-contain" />
          </span>
        </div>
        <h1 className="text-xl font-bold text-white">لوحة الإدارة التنفيذية</h1>
        <p className="text-hdb-green text-sm font-bold">بنك التعمير ��الإسكان — فرع الفيوم</p>

        <div className="grid grid-cols-3 gap-2 mt-4">
          <div className="admin-kpi">
            <div className="text-2xl font-bold text-hdb-green">{fmtPct(branch.totalPct)}</div>
            <div className="text-[10px] font-bold text-white/60">إجمالي الفرع</div>
          </div>
          <div className="admin-kpi">
            <div className="text-2xl font-bold text-white">{active.length}</div>
            <div className="text-[10px] font-bold text-white/60">موظفين</div>
          </div>
          <div className="admin-kpi">
            <div className="text-2xl font-bold text-white">{pendingHistorical.length}</div>
            <div className="text-[10px] font-bold text-white/60">بانتظار الاعتماد</div>
          </div>
        </div>
      </div>

      {/* Period + Tabs */}
      <div className="admin-body">
        <PageLogo dark className="mb-2" />
        <div className="flex gap-2 overflow-x-auto pb-2">
          {(['week', 'month', 'quarter', 'year'] as Period[]).map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className={clsx('text-xs', period === p ? 'hdb-tab-active' : 'hdb-tab-inactive')}>
              {p === 'week' ? '📅 أسبوعي' : p === 'month' ? '🗓️ شهري' : p === 'quarter' ? '📆 ربع' : '📊 سنوي'}
            </button>
          ))}
        </div>

        <div className="admin-tabs-grid pb-3 border-b border-gray-200 mb-4">
          {tabsWithBadges.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={clsx('admin-tab', tab === t.key && 'admin-tab-active')}>
              <t.icon className="w-5 h-5 shrink-0" />
              <span>{t.label}</span>
              {!!t.badge && t.badge > 0 && (
                <span className="admin-tab-badge">{t.badge}</span>
              )}
            </button>
          ))}
        </div>

        {/* TAB: Overview */}
        {tab === 'overview' && (
          <div className="space-y-4">
            <PageLogo variant="tab" dark />
            <div className="admin-card-dark">
              <div className="flex items-center gap-4">
                <ScoreRing pct={branch.totalPct} size={100} />
                <div>
                  <h3 className="font-bold text-white text-lg">🏦 أداء الفرع</h3>
                  <p className="text-hdb-green font-bold">{branch.classificationLabel}</p>
                  <p className="text-white/60 text-xs font-bold mt-1">
                    متوقع {fmtPct(branch.expectedPct)} | 📞 {branch.calls} | 🚶 {branch.visits}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="admin-podium admin-podium-gold">
                <Trophy className="w-5 h-5 text-amber-500 mb-2" />
                <h4 className="font-bold text-sm mb-2">🥇 أفضل 3</h4>
                {top3.map((p, i) => (
                  <div key={p.employeeId} className="flex justify-between text-sm font-bold py-1">
                    <span>{['🥇','🥈','🥉'][i]} {p.employeeName}</span>
                    <span className="text-green-600">{fmtPct(p.totalPct)}</span>
                  </div>
                ))}
              </div>
              <div className="admin-podium admin-podium-red">
                <TrendingUp className="w-5 h-5 text-red-400 mb-2 rotate-180" />
                <h4 className="font-bold text-sm mb-2">📉 أقل 3</h4>
                {bottom3.map((p, i) => (
                  <div key={p.employeeId} className="flex justify-between text-sm font-bold py-1">
                    <span>{i + 1}. {p.employeeName}</span>
                    <span className="text-red-600">{fmtPct(p.totalPct)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="hdb-card p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-bold text-hdb-gray flex items-center gap-2">
                  <Users className="w-4 h-4" /> العملاء الذين تم خدمتهم اليوم
                </h4>
                <span className="text-2xl font-bold text-hdb-green">{totalServedToday.toLocaleString('ar-EG')}</span>
              </div>
              {servedByEmp.filter(e => e.count > 0).length === 0 ? (
                <p className="text-sm font-bold text-gray-400 text-center py-2">لم يتم تسجيل عملاء اليوم بعد</p>
              ) : (
                servedByEmp.filter(e => e.count > 0).map(e => (
                  <div key={e.id} className="flex justify-between py-2 border-b border-gray-50 text-sm font-bold">
                    <span className="text-hdb-gray">{e.name}</span>
                    <span className="text-hdb-green">{e.count.toLocaleString('ar-EG')}</span>
                  </div>
                ))
              )}
            </div>

            <ComparisonChart data={perfs.map(p => ({ name: p.employeeName, pct: p.totalPct }))} />

            <div className="hdb-card p-4">
              <h4 className="font-bold text-hdb-gray mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4" /> ملخص المنتجات — الفرع
              </h4>
              {branch.products.map(p => (
                <div key={p.key} className="flex justify-between py-2 border-b border-gray-50 text-sm font-bold">
                  <span>{p.label} <span className="text-gray-400 text-xs">({p.weight}%)</span></span>
                  <span className="text-hdb-green">{Math.round(p.pct)}%</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: Charts */}
        {tab === 'charts' && (
          <>
            <PageLogo variant="tab" dark />
            <AdminCharts employees={state.employees} entries={state.entries} period={period} />
          </>
        )}

        {/* TAB: Analytics */}
        {tab === 'analytics' && (
          <div className="space-y-4">
            <PageLogo variant="tab" dark />
            <select className="hdb-input" value={selectedEmp ?? ''} onChange={e => setSelectedEmp(e.target.value || null)}>
              <option value="">— اختر موظف للتحليل العميق —</option>
              {active.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>

            {selectedPerf && (
              <>
                <div className="admin-card-dark">
                  <div className="flex items-center gap-3 mb-3">
                    <EmployeeAvatar name={selectedPerf.employeeName} size="md" />
                    <div>
                      <h3 className="font-bold text-white">{selectedPerf.employeeName}</h3>
                      <p className="text-hdb-green text-sm font-bold">{selectedPerf.classificationLabel}</p>
                    </div>
                    <div className="mr-auto text-2xl font-bold text-hdb-green">{fmtPct(selectedPerf.totalPct)}</div>
                  </div>
                  <pre className="text-xs font-bold text-white/80 whitespace-pre-wrap leading-relaxed bg-black/20 rounded-xl p-4">
                    {getAdminAnalysis(selectedPerf)}
                  </pre>
                </div>

                <div className="hdb-card p-4">
                  <h4 className="font-bold mb-2">💡 توصيات للموظف</h4>
                  {getTipsForEmployee(selectedPerf).map((t, i) => (
                    <div key={i} className="tip-row mb-2">{t.icon} <span className="text-sm font-bold">{t.text}</span></div>
                  ))}
                </div>

                <ComparisonChart data={selectedPerf.products.map(p => ({
                  name: p.label.length > 12 ? p.label.slice(0, 10) + '…' : p.label, pct: p.pct
                }))} />
              </>
            )}

            {!selectedEmp && (
              <div className="text-center py-12 text-gray-400 font-bold">
                اختر موظفاً لعرض التحليل الشامل
              </div>
            )}
          </div>
        )}

        {/* TAB: Employees */}
        {tab === 'employees' && (
          <div className="space-y-4">
            <PageLogo variant="tab" dark />
            <div className="grid grid-cols-2 gap-3">
              {perfs.map(p => (
                <button key={p.employeeId} className="admin-emp-card" onClick={() => { setSelectedEmp(p.employeeId); setTab('analytics') }}>
                  <EmployeeAvatar name={p.employeeName} size="md" pct={p.totalPct} ring />
                  <p className="font-bold text-sm mt-2">{p.employeeName}</p>
                  <p className="text-hdb-green font-bold text-lg">{fmtPct(p.totalPct)}</p>
                  <p className="text-[10px] text-gray-400 font-bold">{p.classificationLabel}</p>
                </button>
              ))}
            </div>

            <div className="hdb-card p-4">
              <h4 className="font-bold mb-3">➕ إضافة / إدارة موظفين</h4>
              {state.employees.map(e => (
                <div key={e.id} className="flex items-center justify-between py-2 border-b border-gray-50">
                  <span className={`font-bold text-sm ${e.active ? '' : 'line-through text-gray-400'}`}>{e.name}</span>
                  <button
                    className={`text-xs font-bold px-3 py-1 rounded-lg ${e.active ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}
                    onClick={() => e.active ? setConfirmDeactivate(e.id) : setEmployeeActive(e.id, true)}
                  >
                    {e.active ? 'إلغاء' : 'تفعيل'}
                  </button>
                </div>
              ))}
              <div className="flex gap-2 mt-3">
                <input className="hdb-input-sm flex-1" placeholder="اسم موظف جديد" value={newName} onChange={e => setNewName(e.target.value)} />
                <button className="hdb-btn-primary px-4" onClick={() => { if (newName.trim()) { addNewEmployee(newName.trim()); setNewName('') } }}>➕</button>
              </div>
            </div>
          </div>
        )}

        {/* TAB: Targets */}
        {tab === 'targets' && (
          <div className="space-y-4">
            <PageLogo variant="tab" dark />
            <select className="hdb-input" value={selectedEmp ?? ''} onChange={e => {
              setSelectedEmp(e.target.value || null)
              const emp = state.employees.find(em => em.id === e.target.value)
              if (emp) setTargetEdits({ ...emp.targets })
            }}>
              <option value="">— اختر موظف —</option>
              {state.employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>

            {selectedEmployee && (() => {
              const liabTotal = targetEdits.liabilities ?? selectedEmployee.targets.liabilities
              const split = splitLiabilityWeeklyTarget(liabTotal)
              return (
              <div className="hdb-card p-4 space-y-3">
                <h4 className="font-bold">🎯 مستهدفات {selectedEmployee.name} (أسبوعي)</h4>
                {TARGET_FIELDS.map(({ key, label, weightLabel }) => (
                  <div key={key}>
                    <label className="hdb-label text-sm">{label} {weightLabel && `— ${weightLabel}`}</label>
                    <input type="number" className="hdb-input-sm"
                      value={targetEdits[key] ?? selectedEmployee.targets[key]}
                      onChange={e => setTargetEdits(t => ({ ...t, [key]: parseFloat(e.target.value) || 0 }))}
                      disabled={key === 'internet_bank'} />
                    {key === 'internet_bank' && <p className="text-xs text-gray-400 font-bold">ثابت = 4</p>}
                    {key === 'liabilities' && (
                      <div className="mt-2 text-xs font-bold text-hdb-green bg-green-50 rounded-lg p-2 space-y-1">
                        <p>💳 جاري + توفير (15%): {split.cs.toLocaleString('ar-EG')} ج.م</p>
                        <p>📜 شهادات وودائع (30%): {split.cert.toLocaleString('ar-EG')} ج.م</p>
                      </div>
                    )}
                  </div>
                ))}
                <button className="w-full admin-btn-gold py-3"
                  onClick={() => selectedEmp && setTargets(selectedEmp, { ...targetEdits, internet_bank: 4 } as typeof selectedEmployee.targets)}>
                  💾 حفظ المستهدفات
                </button>
              </div>
              )
            })()}
          </div>
        )}

        {/* TAB: Loans */}
        {tab === 'loans' && (
          <>
            <PageLogo variant="tab" dark />
            <AdminLoansTab summaries={loanSummaries} />
          </>
        )}

        {/* TAB: Cards */}
        {tab === 'cards' && (
          <>
            <PageLogo variant="tab" dark />
            <AdminCardsTab summaries={cardSummaries} />
          </>
        )}

        {/* TAB: Insurance */}
        {tab === 'insurance' && (
          <>
            <PageLogo variant="tab" dark />
            <AdminInsuranceTab summaries={insuranceSummaries} />
          </>
        )}

        {/* TAB: Approvals */}
        {tab === 'approvals' && (
          <div className="space-y-3">
            <PageLogo variant="tab" dark />
            {pendingHistorical.length === 0 ? (
              <div className="text-center py-12 text-gray-400 font-bold">✅ لا توجد طلبات معلقة</div>
            ) : pendingHistorical.map(req => {
              const emp = state.employees.find(e => e.id === req.employeeId)
              return (
                <div key={req.id} className="admin-approval-card">
                  <div className="flex items-center gap-3 mb-3">
                    <EmployeeAvatar name={emp?.name ?? '?'} size="sm" />
                    <div>
                      <p className="font-bold">{emp?.name}</p>
                      <p className="text-xs text-gray-500 font-bold">🗓️ {req.entry.date}</p>
                    </div>
                  </div>
                  <div className="text-sm font-bold text-gray-600 bg-gray-50 rounded-lg p-3 mb-3">
                    إيداعات: {(req.entry.liabilities.current + req.entry.liabilities.savings + req.entry.liabilities.certificates).toLocaleString('ar-EG')} |
                    قروض: {req.entry.assets.toLocaleString('ar-EG')} |
                    كروت: {req.entry.cards} |
                    NTB: {req.entry.ntb}
                  </div>
                  <div className="flex gap-2">
                    <button className="flex-1 hdb-btn-primary py-2" onClick={() => reviewHistorical(req.id, true)}>✅ اعتماد</button>
                    <button className="flex-1 hdb-btn-outline py-2" onClick={() => reviewHistorical(req.id, false)}>❌ رفض</button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!confirmDeactivate}
        title="❌ إلغاء موظف"
        message="هل أنت متأكد من إلغاء هذا الموظف؟"
        variant="danger"
        onConfirm={() => { if (confirmDeactivate) setEmployeeActive(confirmDeactivate, false); setConfirmDeactivate(null) }}
        onCancel={() => setConfirmDeactivate(null)}
      />
    </div>
  )
}
