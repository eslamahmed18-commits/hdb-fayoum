import { Calendar } from 'lucide-react'
import { formatDateAr } from '../lib/calculations'

interface DatePickerProps {
  label?: string
  value: string
  onChange: (v: string) => void
  max?: string
  min?: string
}

export default function DatePicker({ label, value, onChange, max, min }: DatePickerProps) {
  return (
    <div>
      {label && (
        <label className="hdb-label flex items-center gap-2">
          <Calendar className="w-4 h-4 text-hdb-green" />
          {label}
        </label>
      )}
      <div className="relative">
        <input
          type="date"
          className="hdb-input pr-12"
          value={value}
          onChange={e => onChange(e.target.value)}
          max={max}
          min={min}
        />
        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-hdb-green pointer-events-none" />
      </div>
      {value && (
        <p className="mt-1.5 text-sm font-bold text-[#6D9228]">
          🗓️ {formatDateAr(value)}
        </p>
      )}
    </div>
  )
}
