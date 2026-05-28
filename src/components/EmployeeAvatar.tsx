import clsx from 'clsx'

const COLORS = [
  'from-hdb-green to-emerald-600',
  'from-hdb-gray to-slate-600',
  'from-teal-500 to-cyan-600',
  'from-lime-500 to-green-600',
  'from-emerald-500 to-teal-700',
  'from-green-600 to-lime-700',
  'from-slate-500 to-gray-700',
  'from-cyan-600 to-teal-700',
  'from-lime-600 to-emerald-700',
  'from-gray-600 to-hdb-gray'
]

function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) return parts[0][0] + parts[1][0]
  return name.slice(0, 2)
}

function colorFor(name: string): string {
  let h = 0
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h)
  return COLORS[Math.abs(h) % COLORS.length]
}

interface Props {
  name: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  pct?: number
  ring?: boolean
}

const SIZES = {
  sm: 'w-10 h-10 text-sm',
  md: 'w-14 h-14 text-base',
  lg: 'w-20 h-20 text-xl',
  xl: 'w-28 h-28 text-3xl'
}

export default function EmployeeAvatar({ name, size = 'md', pct, ring }: Props) {
  const grad = colorFor(name)
  return (
    <div className="relative inline-flex">
      <div className={clsx(
        'rounded-full bg-gradient-to-br flex items-center justify-center text-white font-bold shadow-lg',
        grad,
        SIZES[size]
      )}>
        {initials(name)}
      </div>
      {ring && pct !== undefined && (
        <svg className="absolute -inset-1 w-[calc(100%+8px)] h-[calc(100%+8px)] -z-10" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="46" fill="none" stroke="#e5e7eb" strokeWidth="6" />
          <circle
            cx="50" cy="50" r="46" fill="none"
            stroke={pct >= 81 ? '#A4C639' : pct >= 51 ? '#3b82f6' : '#f59e0b'}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={`${pct * 2.89} 289`}
            transform="rotate(-90 50 50)"
          />
        </svg>
      )}
    </div>
  )
}

export function ScoreRing({ pct, size = 120, light }: { pct: number; size?: number; light?: boolean }) {
  const r = 40
  const circ = 2 * Math.PI * r
  const offset = circ - (Math.min(100, pct) / 100) * circ
  const color = pct >= 81 ? '#A4C639' : pct >= 51 ? '#3b82f6' : '#f59e0b'

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} fill="none" stroke={light ? 'rgba(255,255,255,0.15)' : '#e5e7eb'} strokeWidth="8" />
        <circle
          cx="50" cy="50" r={r} fill="none"
          stroke={color} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset}
          transform="rotate(-90 50 50)"
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-2xl font-bold ${light ? 'text-white' : 'text-hdb-gray'}`}>{Math.round(pct)}%</span>
        <span className={`text-[10px] font-bold ${light ? 'text-white/60' : 'text-gray-500'}`}>محقق</span>
      </div>
    </div>
  )
}
