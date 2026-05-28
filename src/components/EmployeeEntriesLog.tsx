import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { CalendarDays, ChevronDown, PenLine } from 'lucide-react'
import type { DailyEntry } from '../types'
import { groupEntriesByMonth, fmtEntryDate, fmtNum } from '../lib/entryLog'
import { todayISO } from '../lib/calculations'

interface Props {
  employeeId: string
  entries: DailyEntry[]
}

export default function EmployeeEntriesLog({ employeeId, entries }: Props) {
  const today = todayISO()
  const groups = useMemo(() => groupEntriesByMonth(entries, employeeId), [entries, employeeId])
  const [openMonths, setOpenMonths] = useState<Set<string>>(() => {
    const current = today.slice(0, 7)
    return new Set([current])
  })

  const toggleMonth = (key: string) => {
    setOpenMonths(prev => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  if (!groups.length) {
    return (
      <div className="hdb-card p-8 text-center">
        <CalendarDays className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="font-bold text-gray-500 mb-4">لا توجد إدخالات بعد</p>
        <Link to={`/employee/${employeeId}/entry`} className="hdb-btn-primary inline-flex items-center gap-2">
          <PenLine className="w-4 h-4" /> إدخال اليوم
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="text-sm font-bold text-white/90 bg-black/10 rounded-xl p-3">
        📋 سجل إدخالاتك اليومية — مقسّم حسب الشهر. اليوم: <span className="text-hdb-green">{today}</span>
      </div>

      {groups.map(g => {
        const open = openMonths.has(g.monthKey)
        return (
          <div key={g.monthKey} className="entries-month-block">
            <button
              type="button"
              className="entries-month-header"
              onClick={() => toggleMonth(g.monthKey)}
            >
              <div className="flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-hdb-green shrink-0" />
                <div className="text-right">
                  <p className="font-bold text-hdb-gray">{g.monthLabel}</p>
                  <p className="text-[10px] font-bold text-gray-400">
                    {g.rows.length} يوم | إيداعات {g.totals.deposits.toLocaleString('ar-EG')} ج.م
                  </p>
                </div>
              </div>
              <ChevronDown className={clsx('w-5 h-5 text-gray-400 transition-transform', open && 'rotate-180')} />
            </button>

            {open && (
              <div className="entries-table-wrap">
                <table className="entries-table">
                  <thead>
                    <tr>
                      <th>التاريخ</th>
                      <th>جاري+توفير</th>
                      <th>شهادات</th>
                      <th>قروض</th>
                      <th>كروت</th>
                      <th>NTB</th>
                      <th>📞/🚶</th>
                    </tr>
                  </thead>
                  <tbody>
                    {g.rows.map(row => (
                      <tr
                        key={row.date}
                        className={clsx(
                          row.isToday && 'entries-row-today',
                          !row.hasData && row.isToday && 'entries-row-empty'
                        )}
                      >
                        <td className="entries-date-cell">
                          <span className="font-bold">{fmtEntryDate(row.date)}</span>
                          <span className="text-[10px] text-gray-400 block">{row.date}</span>
                          {row.isToday && !row.hasData && (
                            <Link
                              to={`/employee/${employeeId}/entry`}
                              className="text-[10px] text-hdb-green font-bold block mt-0.5"
                            >
                              ✏️ أدخل الآن
                            </Link>
                          )}
                          {row.isToday && row.hasData && (
                            <span className="entries-badge-today">اليوم</span>
                          )}
                        </td>
                        <td>{fmtNum(row.currentSavings)}</td>
                        <td>{fmtNum(row.certificates)}</td>
                        <td>{fmtNum(row.assets)}</td>
                        <td>{row.cards || '—'}</td>
                        <td>{row.ntb || '—'}</td>
                        <td className="text-[10px]">{row.calls}/{row.visits}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="entries-foot">
                      <td>إجمالي الشهر</td>
                      <td colSpan={2}>{g.totals.deposits.toLocaleString('ar-EG')}</td>
                      <td>{g.totals.assets.toLocaleString('ar-EG')}</td>
                      <td>{g.totals.cards}</td>
                      <td>{g.totals.ntb}</td>
                      <td>{g.totals.calls}/{g.totals.visits}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
