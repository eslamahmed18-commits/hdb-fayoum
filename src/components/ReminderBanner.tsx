import { useEffect, useRef } from 'react'
import { Bell, X } from 'lucide-react'
import { todayISO } from '../lib/calculations'

interface ReminderBannerProps {
  employeeId?: string
  onDismiss?: () => void
}

export default function ReminderBanner({ employeeId, onDismiss }: ReminderBannerProps) {
  const notified = useRef(false)

  useEffect(() => {
    if (!employeeId || notified.current) return
    const check = () => {
      const now = new Date()
      const hour = now.getHours()
      if (hour >= 15 && hour < 16) {
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('🗓️ تذكير — بنك التعمير والإسكان', {
            body: '⏰ الساعة 4 قربت! سجّل أعمالك اليومية الآن 📊',
            icon: '/hdb-logo.png'
          })
          notified.current = true
        }
      }
    }
    const id = setInterval(check, 60_000)
    check()
    return () => clearInterval(id)
  }, [employeeId])

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }, [])

  const now = new Date()
  const hour = now.getHours()
  const show = hour >= 14 && hour < 17
  if (!show) return null

  return (
    <div className="bg-amber-50 border-2 border-amber-300 rounded-xl p-3 flex items-center gap-3 mb-4">
      <Bell className="w-5 h-5 text-amber-600 shrink-0 animate-bounce" />
      <div className="flex-1">
        <p className="text-base font-bold text-amber-900">⏰ تذكير: سجّل أعمالك قبل الساعة 4 مساءً 🗓️</p>
        <p className="text-sm text-amber-700">تاريخ اليوم: {todayISO()}</p>
      </div>
      {onDismiss && (
        <button onClick={onDismiss} className="p-1 rounded-lg hover:bg-amber-100">
          <X className="w-4 h-4 text-amber-700" />
        </button>
      )}
    </div>
  )
}
