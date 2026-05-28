import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, Radar, Legend,
  PieChart, Pie, Cell
} from 'recharts'
import type { EmployeePerformance } from '../types'

const COLORS = ['#A4C639', '#58595B', '#8BAB2F', '#6D6E71', '#C5D86D', '#3D3D3D']

interface PerformanceChartsProps {
  perf: EmployeePerformance
}

export default function PerformanceCharts({ perf }: PerformanceChartsProps) {
  const barData = perf.products.map(p => ({
    name: p.label.length > 8 ? p.label.slice(0, 7) + '…' : p.label,
    achieved: Math.round(p.pct),
    target: 100
  }))

  const radarData = perf.products.map(p => ({
    product: p.label.length > 8 ? p.label.slice(0, 7) + '…' : p.label,
    pct: Math.round(p.pct),
    fullMark: 100
  }))

  const pieData = perf.products.map(p => ({
    name: p.label.length > 8 ? p.label.slice(0, 7) + '…' : p.label,
    value: p.weightedPct
  }))

  return (
    <div className="space-y-4">
      <div className="hdb-card p-4">
        <h4 className="hdb-section-title mb-3">📊 أداء المنتجات</h4>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={barData} layout="vertical" margin={{ left: 10, right: 20 }}>
            <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12, fontWeight: 700 }} />
            <YAxis type="category" dataKey="name" width={70} tick={{ fontSize: 11, fontWeight: 700 }} />
            <Tooltip formatter={(v: number) => [`${v}%`, 'التحقق']} />
            <Bar dataKey="achieved" fill="#A4C639" radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="hdb-card p-4">
        <h4 className="hdb-section-title mb-3">🎯 خريطة الأداء</h4>
        <ResponsiveContainer width="100%" height={240}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="#ddd" />
            <PolarAngleAxis dataKey="product" tick={{ fontSize: 11, fontWeight: 700 }} />
            <Radar name="التحقق %" dataKey="pct" stroke="#A4C639" fill="#A4C639" fillOpacity={0.4} />
            <Legend />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      <div className="hdb-card p-4">
        <h4 className="hdb-section-title mb-3">⚖️ مساهمة الوزن النسبي</h4>
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name, value }) => `${name}: ${Math.round(value)}%`}>
              {pieData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(v: number) => [`${Math.round(v)}%`, 'مساهمة']} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export function ComparisonChart({ data }: { data: { name: string; pct: number }[] }) {
  return (
    <div className="hdb-card p-4">
      <h4 className="hdb-section-title mb-3">📈 مقارنة الأداء</h4>
      <ResponsiveContainer width="100%" height={Math.max(200, data.length * 40)}>
        <BarChart data={data} layout="vertical" margin={{ left: 10, right: 20 }}>
          <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12, fontWeight: 700 }} />
          <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11, fontWeight: 700 }} />
          <Tooltip formatter={(v: number) => [`${Math.round(v)}%`, 'التحقق']} />
          <Bar dataKey="pct" fill="#A4C639" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
