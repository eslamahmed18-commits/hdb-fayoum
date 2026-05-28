import { useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
  RadarChart, PolarGrid, PolarAngleAxis, Radar,
  PieChart, Pie, Cell, CartesianGrid, Line,
  ComposedChart, Area
} from 'recharts'
import type { Employee, DailyEntry, Period } from '../types'
import { PRODUCT_LABELS, SCORING_PRODUCT_KEYS } from '../types'
import type { ProductKey } from '../types'
import { calcEmployeePerformance, calcBranchTotals, periodRange } from '../lib/calculations'
import { format, eachDayOfInterval, isWeekend } from 'date-fns'

const COLORS = ['#A4C639', '#58595B', '#8BAB2F', '#6D6E71', '#C5D86D', '#3D3D3D', '#10b981', '#f59e0b']

interface AdminChartsProps {
  employees: Employee[]
  entries: DailyEntry[]
  period: Period
}

export default function AdminCharts({ employees, entries, period }: AdminChartsProps) {
  const active = employees.filter(e => e.active)
  const perfs = useMemo(
    () => active.map(e => calcEmployeePerformance(e, entries, period)).sort((a, b) => b.totalPct - a.totalPct),
    [active, entries, period]
  )
  const branch = useMemo(() => calcBranchTotals(active, entries, period), [active, entries, period])

  const productKeys = SCORING_PRODUCT_KEYS

  const productByEmployee = productKeys.map(key => ({
    product: PRODUCT_LABELS[key].length > 10 ? PRODUCT_LABELS[key].slice(0, 8) + '…' : PRODUCT_LABELS[key],
    ...Object.fromEntries(perfs.map(p => {
      const prod = p.products.find(x => x.key === key)
      return [p.employeeName.split(' ')[0], Math.round(prod?.pct ?? 0)]
    }))
  }))

  const classificationData = [
    { name: 'يفوق التوقعات', value: perfs.filter(p => p.classification === 'exceeds').length, fill: '#A4C639' },
    { name: 'يلبي التوقعات', value: perfs.filter(p => p.classification === 'meets').length, fill: '#3b82f6' },
    { name: 'يحتاج تطوير', value: perfs.filter(p => p.classification === 'develop').length, fill: '#f59e0b' }
  ].filter(d => d.value > 0)

  const dailyTrend = useMemo(() => {
    const { start, end } = periodRange(period)
    const days = eachDayOfInterval({ start, end }).filter(d => !isWeekend(d))
    return days.map(d => {
      const ds = format(d, 'yyyy-MM-dd')
      const dayEntries = entries.filter(e => e.date === ds && active.some(a => a.id === e.employeeId))
      const totalAchieved = dayEntries.reduce((s, e) =>
        s + e.liabilities.current + e.liabilities.savings + e.liabilities.certificates
        + e.assets + e.cards + e.internet_bank + e.ntb + e.bank_insurance.success, 0)
      return {
        day: format(d, 'dd/MM'),
        ach: totalAchieved,
        visits: dayEntries.reduce((s, e) => s + e.visits, 0),
        calls: dayEntries.reduce((s, e) => s + e.calls, 0)
      }
    })
  }, [entries, active, period])

  const visitsCalls = perfs.map(p => ({
    name: p.employeeName.split(' ')[0],
    visits: p.visits,
    calls: p.calls
  }))

  const weightContribution = branch.products.map(p => ({
    name: p.label.split('(')[0].trim(),
    weighted: Math.round(p.weightedPct),
    pct: Math.round(p.pct)
  }))

  const topBottom = [
    ...perfs.slice(0, 3).map(p => ({ name: p.employeeName, pct: p.totalPct, group: 'أفضل' })),
    ...[...perfs].sort((a, b) => a.totalPct - b.totalPct).slice(0, 3)
      .map(p => ({ name: p.employeeName, pct: p.totalPct, group: 'أقل' }))
  ]

  return (
    <div className="space-y-4">
      {/* 1 — Branch products */}
      <ChartCard title="📊 تحقق منتجات الفرع">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={branch.products.map(p => ({ name: p.label.split('(')[0].trim(), pct: Math.round(p.pct) }))}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
            <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 700 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 11, fontWeight: 700 }} />
            <Tooltip formatter={(v: number) => [`${v}%`, 'التحقق']} />
            <Bar dataKey="pct" fill="#A4C639" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 2 — Employee ranking */}
      <ChartCard title="🏆 ترتيب الموظفين">
        <ResponsiveContainer width="100%" height={Math.max(220, perfs.length * 36)}>
          <BarChart data={perfs.map(p => ({ name: p.employeeName, pct: Math.round(p.totalPct) }))} layout="vertical" margin={{ left: 10, right: 20 }}>
            <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fontWeight: 700 }} />
            <YAxis type="category" dataKey="name" width={85} tick={{ fontSize: 10, fontWeight: 700 }} />
            <Tooltip formatter={(v: number) => [`${v}%`, 'التحقق الكلي']} />
            <Bar dataKey="pct" fill="#58595B" radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 3 — Product x Employee matrix */}
      <ChartCard title="📋 كل منتج × كل موظف">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={productByEmployee}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
            <XAxis dataKey="product" tick={{ fontSize: 9, fontWeight: 700 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 10, fontWeight: 700 }} />
            <Tooltip />
            <Legend wrapperStyle={{ fontSize: 10, fontWeight: 700 }} />
            {perfs.map((p, i) => (
              <Bar key={p.employeeId} dataKey={p.employeeName.split(' ')[0]} fill={COLORS[i % COLORS.length]} radius={[2, 2, 0, 0]} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 4 — Branch radar */}
      <ChartCard title="🎯 خريطة أداء الفرع">
        <ResponsiveContainer width="100%" height={260}>
          <RadarChart data={branch.products.map(p => ({ product: p.label.split(' ')[0], pct: Math.round(p.pct) }))}>
            <PolarGrid stroke="#ddd" />
            <PolarAngleAxis dataKey="product" tick={{ fontSize: 10, fontWeight: 700 }} />
            <Radar name="التحقق %" dataKey="pct" stroke="#A4C639" fill="#A4C639" fillOpacity={0.35} />
            <Tooltip formatter={(v: number) => [`${v}%`, '']} />
          </RadarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 5 — Weight contribution pie */}
      <ChartCard title="⚖️ مساهمة الأوزان في التحقق الكلي">
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie data={weightContribution} dataKey="weighted" nameKey="name" cx="50%" cy="50%" outerRadius={80}
              label={({ name, value }) => `${name}: ${value}%`}>
              {weightContribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip formatter={(v: number) => [`${v}%`, 'مساهمة']} />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 6 — Classification donut */}
      <ChartCard title="📈 توزيع التصنيفات">
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={classificationData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={75}
              label={({ name, value }) => `${name}: ${value}`}>
              {classificationData.map((d, i) => <Cell key={i} fill={d.fill} />)}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 7 — Daily trend */}
      <ChartCard title="📅 اتجاه الإنجاز اليومي">
        <ResponsiveContainer width="100%" height={240}>
          <ComposedChart data={dailyTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
            <XAxis dataKey="day" tick={{ fontSize: 10, fontWeight: 700 }} />
            <YAxis yAxisId="left" tick={{ fontSize: 10, fontWeight: 700 }} />
            <YAxis yAxisId="right" orientation="left" hide />
            <Tooltip />
            <Legend wrapperStyle={{ fontSize: 10, fontWeight: 700 }} />
            <Area yAxisId="left" type="monotone" dataKey="ach" fill="#A4C63933" stroke="#A4C639" name="إنجاز" />
            <Line yAxisId="left" type="monotone" dataKey="visits" stroke="#58595B" name="زيارات" strokeWidth={2} dot={false} />
            <Line yAxisId="left" type="monotone" dataKey="calls" stroke="#3b82f6" name="مكالمات" strokeWidth={2} dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 8 — Visits & Calls */}
      <ChartCard title="📞 الزيارات والمكالمات">
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={visitsCalls}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
            <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 700 }} />
            <YAxis tick={{ fontSize: 10, fontWeight: 700 }} />
            <Tooltip />
            <Legend wrapperStyle={{ fontSize: 10, fontWeight: 700 }} />
            <Bar dataKey="visits" fill="#A4C639" name="زيارات" radius={[4, 4, 0, 0]} />
            <Bar dataKey="calls" fill="#58595B" name="مكالمات" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 9 — Top vs Bottom */}
      <ChartCard title="🥇 أفضل 3 vs 📉 أقل 3">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={topBottom}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
            <XAxis dataKey="name" tick={{ fontSize: 9, fontWeight: 700 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 10, fontWeight: 700 }} />
            <Tooltip formatter={(v: number) => [`${Math.round(v)}%`, '']} />
            <Bar dataKey="pct" fill="#A4C639" radius={[6, 6, 0, 0]}
              label={{ position: 'top', fontSize: 10, fontWeight: 700, formatter: (v: number) => `${Math.round(v)}%` }} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 10 — Expected vs Actual per employee */}
      <ChartCard title="📈 المتوقع vs المحقق">
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={perfs.map(p => ({
            name: p.employeeName.split(' ')[0],
            expected: Math.round(p.expectedPct),
            actual: Math.round(p.totalPct)
          }))}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
            <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 700 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 10, fontWeight: 700 }} />
            <Tooltip />
            <Legend wrapperStyle={{ fontSize: 10, fontWeight: 700 }} />
            <Bar dataKey="expected" fill="#94a3b8" name="متوقع" radius={[4, 4, 0, 0]} />
            <Bar dataKey="actual" fill="#A4C639" name="محقق" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  )
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="hdb-card p-4 border border-gray-100 shadow-sm">
      <h4 className="font-bold text-hdb-gray mb-3 text-sm">{title}</h4>
      {children}
    </div>
  )
}
