import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import DatePicker from '../components/DatePicker'
import ReminderBanner from '../components/ReminderBanner'
import PendingFollowUp from '../components/PendingFollowUp'
import BackButton from '../components/BackButton'
import { todayISO } from '../lib/calculations'
import { uid } from '../lib/storage'
import type { DailyEntry } from '../types'
import { emptyDailyEntry } from '../types'

function NumInput({ label, value, onChange, step = 1 }: {
  label: string; value: number; onChange: (v: number) => void; step?: number
}) {
  return (
    <div>
      <label className="hdb-label">{label}</label>
      <input
        type="number"
        className="hdb-input"
        value={value || ''}
        onChange={e => onChange(parseFloat(e.target.value) || 0)}
        step={step}
        min={0}
      />
    </div>
  )
}

export default function DailyEntryPage() {
  const { id: routeEmployeeId } = useParams<{ id: string }>()
  const { state, saveEntry } = useApp()
  const [employeeId, setEmployeeId] = useState(routeEmployeeId ?? state.employees.find(e => e.active)?.id ?? '')
  const [date, setDate] = useState(todayISO())
  const [saved, setSaved] = useState(false)
  const [form, setForm] = useState<Omit<DailyEntry, 'id' | 'createdAt'>>(() =>
    emptyDailyEntry(employeeId, date)
  )

  useEffect(() => {
    const existing = state.entries.find(e => e.employeeId === employeeId && e.date === date)
    if (existing) {
      setForm({
        employeeId: existing.employeeId,
        date: existing.date,
        liabilities: { ...existing.liabilities },
        assets: existing.assets,
        cards: existing.cards,
        internet_bank: existing.internet_bank,
        bank_insurance: { ...existing.bank_insurance },
        ntb: existing.ntb,
        loanExtra: { ...existing.loanExtra },
        cardExtra: { ...existing.cardExtra },
        visits: existing.visits,
        calls: existing.calls,
        customersServed: existing.customersServed ?? 0,
        notes: existing.notes
      })
    } else {
      setForm(emptyDailyEntry(employeeId, date))
    }
    setSaved(false)
  }, [employeeId, date, state.entries])

  const handleSave = () => {
    const entry: DailyEntry = {
      ...form,
      id: state.entries.find(e => e.employeeId === employeeId && e.date === date)?.id ?? uid(),
      createdAt: new Date().toISOString()
    }
    saveEntry(entry)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const emp = state.employees.find(e => e.id === employeeId)

  return (
    <div className="space-y-4 pb-8">
      <BackButton to={`/employee/${employeeId}`} label="رجوع" />
      <h2 className="hdb-section-title-light">✏️ الإدخال اليومي</h2>
      <ReminderBanner employeeId={employeeId} />
      <PendingFollowUp employeeId={employeeId} />

      <div className="hdb-card p-4 space-y-4">
        <div>
          <label className="hdb-label">👤 الموظف</label>
          <select
            className="hdb-input"
            value={employeeId}
            onChange={e => setEmployeeId(e.target.value)}
            disabled={!!routeEmployeeId}
          >
            {state.employees.filter(e => e.active).map(e => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>
        </div>

        <DatePicker label="🗓️ تاريخ الإدخال" value={date} max={todayISO()} onChange={setDate} />

        {emp && (
          <div className="bg-white/95 rounded-xl p-3 text-sm font-bold text-hdb-gray">
            📋 المستهدف الأسبوعي: إيداعات {emp.targets.liabilities.toLocaleString('ar-EG')} |
            قروض {emp.targets.assets.toLocaleString('ar-EG')} |
            كروت {emp.targets.cards} |
            NTB {emp.targets.ntb}
          </div>
        )}
      </div>

      {/* Liabilities — 45% = 15% + 30% */}
      <div className="hdb-card p-4 space-y-3">
        <h3 className="hdb-section-title">💰 الإيداعات — 45% (15% جاري/توفير + 30% شهادات)</h3>
        <p className="text-xs font-bold text-gray-500 bg-gray-50 rounded-lg p-2">
          🏦 حسابات جارية + توفير = 15% من التقييم | 📜 شهادات وودائع = 30%
        </p>
        <NumInput label="حسابات جارية (15%)" value={form.liabilities.current}
          onChange={v => setForm(f => ({ ...f, liabilities: { ...f.liabilities, current: v } }))} step={1000} />
        <NumInput label="توفير (15%)" value={form.liabilities.savings}
          onChange={v => setForm(f => ({ ...f, liabilities: { ...f.liabilities, savings: v } }))} step={1000} />
        <NumInput label="شهادات وودائع (30%)" value={form.liabilities.certificates}
          onChange={v => setForm(f => ({ ...f, liabilities: { ...f.liabilities, certificates: v } }))} step={1000} />
      </div>

      {/* Assets / Loans */}
      <div className="hdb-card p-4 space-y-3">
        <h3 className="hdb-section-title">🏦 القروض (Assets) — 20%</h3>
        <NumInput label="قروض محققة (قيمة)" value={form.assets}
          onChange={v => setForm(f => ({ ...f, assets: v }))} step={1000} />
        <div className="border-t border-dashed border-gray-200 pt-3">
          <p className="text-sm font-bold text-gray-500 mb-2">📋 لا تُحسب في التارجت:</p>
          <div className="grid grid-cols-2 gap-2">
            <NumInput label="موقعة — عدد" value={form.loanExtra.signedCount}
              onChange={v => setForm(f => ({ ...f, loanExtra: { ...f.loanExtra, signedCount: v } }))} />
            <NumInput label="موقعة — قيمة" value={form.loanExtra.signedValue}
              onChange={v => setForm(f => ({ ...f, loanExtra: { ...f.loanExtra, signedValue: v } }))} step={1000} />
            <NumInput label="محمّلة — عدد" value={form.loanExtra.uploadedCount}
              onChange={v => setForm(f => ({ ...f, loanExtra: { ...f.loanExtra, uploadedCount: v } }))} />
            <NumInput label="محمّلة — قيمة" value={form.loanExtra.uploadedValue}
              onChange={v => setForm(f => ({ ...f, loanExtra: { ...f.loanExtra, uploadedValue: v } }))} step={1000} />
          </div>
        </div>
      </div>

      {/* Cards */}
      <div className="hdb-card p-4 space-y-3">
        <h3 className="hdb-section-title">💳 الكروت (Cards) — 20%</h3>
        <NumInput label="كروت محققة (عدد)" value={form.cards}
          onChange={v => setForm(f => ({ ...f, cards: v }))} />
        <div className="border-t border-dashed border-gray-200 pt-3">
          <p className="text-sm font-bold text-gray-500 mb-2">📋 لا تُحسب في التارجت:</p>
          <div className="grid grid-cols-2 gap-2">
            <NumInput label="موقعة — عدد" value={form.cardExtra.signedCount}
              onChange={v => setForm(f => ({ ...f, cardExtra: { ...f.cardExtra, signedCount: v } }))} />
            <NumInput label="محمّلة — عدد" value={form.cardExtra.uploadedCount}
              onChange={v => setForm(f => ({ ...f, cardExtra: { ...f.cardExtra, uploadedCount: v } }))} />
          </div>
        </div>
      </div>

      {/* Other products */}
      <div className="hdb-card p-4 space-y-3">
        <h3 className="hdb-section-title">📱 منتجات أخرى</h3>
        <NumInput label="إنترنت بنكي (ثابت 4)" value={form.internet_bank}
          onChange={v => setForm(f => ({ ...f, internet_bank: v }))} />
        <NumInput label="عملاء جدد NTB — 5%" value={form.ntb}
          onChange={v => setForm(f => ({ ...f, ntb: v }))} />
      </div>

      {/* Insurance */}
      <div className="hdb-card p-4 space-y-3">
        <h3 className="hdb-section-title">🛡️ تأمين بنكي — 5%</h3>
        <NumInput label="عدد الترشيحات" value={form.bank_insurance.nominations}
          onChange={v => setForm(f => ({ ...f, bank_insurance: { ...f.bank_insurance, nominations: v } }))} />
        <div className="grid grid-cols-2 gap-2">
          <NumInput label="✅ نجح" value={form.bank_insurance.success}
            onChange={v => setForm(f => ({ ...f, bank_insurance: { ...f.bank_insurance, success: v } }))} />
          <NumInput label="❌ فشل" value={form.bank_insurance.failed}
            onChange={v => setForm(f => ({ ...f, bank_insurance: { ...f.bank_insurance, failed: v } }))} />
        </div>
        <div>
          <label className="hdb-label">📝 أسباب فشل المحاولة</label>
          <textarea
            className="hdb-input min-h-[60px]"
            value={form.bank_insurance.failReasons}
            onChange={e => setForm(f => ({ ...f, bank_insurance: { ...f.bank_insurance, failReasons: e.target.value } }))}
          />
        </div>
      </div>

      {/* Visits & Calls */}
      <div className="hdb-card p-4 space-y-3">
        <h3 className="hdb-section-title">📞 الزيارات والمكالمات</h3>
        <div className="grid grid-cols-2 gap-3">
          <NumInput label="🚶 زيارات" value={form.visits}
            onChange={v => setForm(f => ({ ...f, visits: v }))} />
          <NumInput label="📞 مكالمات" value={form.calls}
            onChange={v => setForm(f => ({ ...f, calls: v }))} />
        </div>
        <NumInput label="👥 عدد العملاء الذين تم خدمتهم اليوم" value={form.customersServed}
          onChange={v => setForm(f => ({ ...f, customersServed: v }))} />
      </div>

      <div>
        <label className="hdb-label">📝 ملاحظات</label>
        <textarea
          className="hdb-input min-h-[60px]"
          value={form.notes}
          onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
        />
      </div>

      <button className="w-full hdb-btn-primary py-4 text-lg" onClick={handleSave}>
        💾 حفظ الإدخال اليومي
      </button>

      {saved && (
        <div className="hdb-card p-4 bg-green-50 border-2 border-green-300 text-center">
          <p className="text-base font-bold text-green-800">✅ تم الحفظ بنجاح!</p>
        </div>
      )}
    </div>
  )
}
