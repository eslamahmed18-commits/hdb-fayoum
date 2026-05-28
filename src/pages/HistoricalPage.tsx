import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { History, Clock } from 'lucide-react'
import { useApp } from '../context/AppContext'
import DatePicker from '../components/DatePicker'
import BackButton from '../components/BackButton'
import { todayISO } from '../lib/calculations'
import { emptyDailyEntry } from '../types'
import type { DailyEntry } from '../types'

function NumInput({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <label className="hdb-label">{label}</label>
      <input type="number" className="hdb-input" value={value || ''} onChange={e => onChange(parseFloat(e.target.value) || 0)} min={0} />
    </div>
  )
}

export default function HistoricalPage() {
  const { id: routeEmployeeId } = useParams<{ id: string }>()
  const { state, submitHistorical, reviewHistorical } = useApp()
  const [employeeId, setEmployeeId] = useState(routeEmployeeId ?? state.employees.find(e => e.active)?.id ?? '')
  const [date, setDate] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState<Omit<DailyEntry, 'id' | 'createdAt'>>(() =>
    emptyDailyEntry(employeeId, date || todayISO())
  )

  useEffect(() => {
    if (date) setForm(emptyDailyEntry(employeeId, date))
  }, [employeeId, date])

  const handleSubmit = () => {
    if (!date) return
    submitHistorical({ employeeId, entry: { ...form, employeeId, date } })
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 3000)
  }

  const pending = state.historicalRequests.filter(r => r.status === 'pending')

  return (
    <div className="space-y-4 pb-8">
      <BackButton to={`/employee/${employeeId}`} label="رجوع" />
      <div className="flex items-center gap-3">
        <History className="w-6 h-6 text-hdb-green" />
        <h2 className="hdb-section-title-light">🗓️ إدخال بيانات تاريخية</h2>
      </div>

      <div className="hdb-card p-4 bg-amber-50 border-2 border-amber-200">
        <p className="text-sm font-bold text-amber-800">
          ⏳ البيانات التاريخية تحتاج اعتماد الإدارة قبل احتسابها
        </p>
      </div>

      <div className="hdb-card p-4 space-y-4">
        <div>
          <label className="hdb-label">👤 الموظف</label>
          <select className="hdb-input" value={employeeId} onChange={e => setEmployeeId(e.target.value)} disabled={!!routeEmployeeId}>
            {state.employees.filter(e => e.active).map(e => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>
        </div>

        <DatePicker
          label="📆 اختر التاريخ"
          value={date}
          onChange={setDate}
          max={todayISO()}
        />

        {date && (
          <>
            <div className="hdb-card p-4 space-y-3 bg-hdb-bg">
              <h3 className="text-base font-bold text-hdb-gray">💰 الإيداعات — 15% جاري/توفير + 30% شهادات</h3>
              <NumInput label="حسابات جارية (15%)" value={form.liabilities.current}
                onChange={v => setForm(f => ({ ...f, liabilities: { ...f.liabilities, current: v } }))} />
              <NumInput label="توفير (15%)" value={form.liabilities.savings}
                onChange={v => setForm(f => ({ ...f, liabilities: { ...f.liabilities, savings: v } }))} />
              <NumInput label="شهادات وودائع (30%)" value={form.liabilities.certificates}
                onChange={v => setForm(f => ({ ...f, liabilities: { ...f.liabilities, certificates: v } }))} />
            </div>

            <NumInput label="🏦 قروض (قيمة)" value={form.assets}
              onChange={v => setForm(f => ({ ...f, assets: v }))} />
            <NumInput label="💳 كروت (عدد)" value={form.cards}
              onChange={v => setForm(f => ({ ...f, cards: v }))} />
            <NumInput label="📱 إنترنت بنكي" value={form.internet_bank}
              onChange={v => setForm(f => ({ ...f, internet_bank: v }))} />
            <NumInput label="👥 NTB" value={form.ntb}
              onChange={v => setForm(f => ({ ...f, ntb: v }))} />
            <NumInput label="🛡️ تأمين (نجح)" value={form.bank_insurance.success}
              onChange={v => setForm(f => ({ ...f, bank_insurance: { ...f.bank_insurance, success: v } }))} />
            <div className="grid grid-cols-2 gap-2">
              <NumInput label="🚶 زيارات" value={form.visits}
                onChange={v => setForm(f => ({ ...f, visits: v }))} />
              <NumInput label="📞 مكالمات" value={form.calls}
                onChange={v => setForm(f => ({ ...f, calls: v }))} />
            </div>

            <button className="w-full hdb-btn-primary py-3" onClick={handleSubmit}>
              📤 إرسال للاعتماد
            </button>
          </>
        )}
      </div>

      {submitted && (
        <div className="hdb-card p-4 bg-green-50 border-2 border-green-300 text-center">
          <p className="font-bold text-green-800">✅ تم الإرسال — في انتظار اعتماد الإدارة</p>
        </div>
      )}

      {/* Pending requests for admin */}
      {state.adminUnlocked && pending.length > 0 && (
        <div className="space-y-3">
          <h3 className="hdb-section-title flex items-center gap-2">
            <Clock className="w-5 h-5" /> طلبات بانتظار الاعتماد ({pending.length})
          </h3>
          {pending.map(req => {
            const emp = state.employees.find(e => e.id === req.employeeId)
            return (
              <div key={req.id} className="hdb-card p-4 border-2 border-hdb-green/30">
                <p className="font-bold text-hdb-gray">{emp?.name} — 🗓️ {req.entry.date}</p>
                <p className="text-sm text-gray-600 mt-1">
                  إيداعات: {(req.entry.liabilities.current + req.entry.liabilities.savings + req.entry.liabilities.certificates).toLocaleString('ar-EG')} |
                  قروض: {req.entry.assets.toLocaleString('ar-EG')} |
                  كروت: {req.entry.cards}
                </p>
                <div className="flex gap-2 mt-3">
                  <button className="flex-1 hdb-btn-primary py-2" onClick={() => reviewHistorical(req.id, true)}>
                    ✅ اعتماد
                  </button>
                  <button className="flex-1 hdb-btn-outline py-2" onClick={() => reviewHistorical(req.id, false)}>
                    ❌ رفض
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* History of requests */}
      {state.historicalRequests.filter(r => r.status !== 'pending').length > 0 && (
        <div className="hdb-card p-4">
          <h3 className="hdb-section-title mb-2">📋 سجل الطلبات</h3>
          {state.historicalRequests.filter(r => r.status !== 'pending').slice(0, 10).map(req => {
            const emp = state.employees.find(e => e.id === req.employeeId)
            return (
              <div key={req.id} className="flex justify-between py-2 border-b border-gray-100 text-sm font-bold">
                <span>{emp?.name} — {req.entry.date}</span>
                <span className={req.status === 'approved' ? 'text-green-600' : 'text-red-600'}>
                  {req.status === 'approved' ? '✅ معتمد' : '❌ مرفوض'}
                </span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
