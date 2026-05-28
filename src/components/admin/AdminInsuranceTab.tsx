import clsx from 'clsx'
import EmployeeAvatar from '../../components/EmployeeAvatar'
import type { EmployeeInsuranceSummary } from '../../lib/adminTracking'

export function AdminInsuranceTab({ summaries }: { summaries: EmployeeInsuranceSummary[] }) {
  const withData = summaries.filter(s => s.nominations > 0)
  const alerts = summaries.filter(s => s.alert)

  return (
    <div className="space-y-4">
      <p className="text-sm font-bold text-white/90 bg-black/10 rounded-xl p-3">
        🛡️ متابعة التأمين البنكي — ترشيحات | نجاح | فشل | أسباب
      </p>

      {alerts.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-bold text-white text-sm">🚨 تنبيهات للإدارة</h4>
          {alerts.map(s => (
            <div key={s.employeeId} className="bg-red-50 border-2 border-red-300 rounded-xl p-4">
              <p className="font-bold text-red-800 text-sm">{s.alert}</p>
            </div>
          ))}
        </div>
      )}

      {!withData.length ? (
        <div className="hdb-card p-10 text-center">
          <p className="font-bold text-gray-500">لا توجد ترشيحات تأمين في هذه الفترة</p>
        </div>
      ) : (
        withData.map(s => (
          <div key={s.employeeId} className="hdb-card p-4">
            <div className="flex items-center gap-3 mb-3">
              <EmployeeAvatar name={s.employeeName} size="sm" />
              <div className="flex-1">
                <p className="font-bold text-hdb-gray">{s.employeeName}</p>
                {s.alert && <p className="text-xs font-bold text-red-600 mt-0.5">{s.alert}</p>}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 mb-3">
              <div className="rounded-xl p-3 bg-blue-50 border border-blue-200 text-center">
                <div className="text-[10px] font-bold text-blue-600">📋 ترشيحات</div>
                <div className="text-2xl font-bold text-blue-800">{s.nominations}</div>
              </div>
              <div className="rounded-xl p-3 bg-green-50 border border-green-200 text-center">
                <div className="text-[10px] font-bold text-green-600">✅ نجح</div>
                <div className="text-2xl font-bold text-green-800">{s.success}</div>
                <div className="text-[10px] font-bold text-green-600">{Math.round(s.successRate)}%</div>
              </div>
              <div className={clsx(
                'rounded-xl p-3 border text-center',
                s.failed > 0 ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-100'
              )}>
                <div className="text-[10px] font-bold text-red-600">❌ فشل</div>
                <div className="text-2xl font-bold text-red-800">{s.failed}</div>
                <div className="text-[10px] font-bold text-red-600">{Math.round(s.failRate)}%</div>
              </div>
            </div>

            {s.nominations > 0 && s.success === 0 && (
              <div className="bg-amber-50 border-2 border-amber-300 rounded-xl p-3 mb-3">
                <p className="text-sm font-bold text-amber-900">
                  💡 {s.employeeName} رشّح {s.nominations} — و<strong>كلهم فشلوا</strong>. غالباً يحتاج:
                </p>
                <ul className="text-xs font-bold text-amber-800 mt-2 space-y-1 mr-4">
                  <li>• تدريب على عرض منتج التأمين</li>
                  <li>• مراجعة طريقة الترغيب والتعامل مع الاعتراضات</li>
                  <li>• متابعة معه في مكالمة تجريبية</li>
                </ul>
              </div>
            )}

            {s.failReasons.length > 0 && (
              <div className="bg-gray-50 rounded-xl p-3 mb-3">
                <p className="text-xs font-bold text-gray-600 mb-2">📝 أسباب الفشل المسجّلة:</p>
                {s.failReasons.map((r, i) => (
                  <p key={i} className="text-sm font-bold text-hdb-gray py-1 border-b border-gray-100 last:border-0">• {r}</p>
                ))}
              </div>
            )}

            {s.dailyRows.length > 0 && (
              <details>
                <summary className="text-xs font-bold text-hdb-green cursor-pointer">📋 تفاصيل يومية</summary>
                <div className="mt-2 space-y-1 max-h-48 overflow-y-auto">
                  {s.dailyRows.map(r => (
                    <div key={r.date} className="text-xs font-bold bg-gray-50 rounded-lg p-2">
                      <div className="flex justify-between text-gray-600">
                        <span>🗓️ {r.date}</span>
                        <span>ترشيح {r.nominations} | ✅ {r.success} | ❌ {r.failed}</span>
                      </div>
                      {r.failReasons.trim() && (
                        <p className="text-red-700 mt-1">💬 {r.failReasons}</p>
                      )}
                    </div>
                  ))}
                </div>
              </details>
            )}
          </div>
        ))
      )}
    </div>
  )
}
