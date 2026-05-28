import { Link, useLocation } from 'react-router-dom'
import clsx from 'clsx'
import { Home, BarChart3, Trophy, Shield, History, PenLine } from 'lucide-react'
import { useApp } from '../context/AppContext'

import { LOGO_URL } from '../lib/branding'

const NAV = [
  { to: '/', icon: Home, label: 'الرئيسية' },
  { to: '/results', icon: BarChart3, label: 'النتائج' },
  { to: '/entry', icon: PenLine, label: 'إدخال' },
  { to: '/achievements', icon: Trophy, label: 'إنجازات' },
  { to: '/historical', icon: History, label: 'تاريخي' },
  { to: '/admin', icon: Shield, label: 'إدارة' }
]

export default function Layout({ children }: { children: React.ReactNode }) {
  const loc = useLocation()
  const { state } = useApp()

  return (
    <div className="min-h-dvh flex flex-col max-w-lg mx-auto">
      <header className="bg-white border-b-2 border-hdb-green/20 sticky top-0 z-40 shadow-sm">
        <div className="px-4 py-3 flex items-center gap-3">
          <img src={LOGO_URL} alt="بنك التعمير والإسكان" className="h-10 w-auto object-contain" />
          <div className="flex-1 min-w-0">
            <h1 className="text-sm font-bold text-hdb-gray leading-tight truncate">
              بنك التعمير والإسكان
            </h1>
            <p className="text-xs font-bold text-hdb-green">فرع الفيوم — متابعة المستهدفات 📊</p>
          </div>
          {state.adminUnlocked && (
            <span className="hdb-badge-exceeds text-xs">🔐 إدارة</span>
          )}
        </div>
      </header>

      <main className="flex-1 px-4 py-4 pb-24 overflow-x-hidden">
        {children}
      </main>

      <nav className="fixed bottom-0 inset-x-0 bg-white border-t-2 border-hdb-green/20 shadow-lg z-40">
        <div className="max-w-lg mx-auto flex">
          {NAV.map(({ to, icon: Icon, label }) => (
            <Link
              key={to}
              to={to}
              className={clsx(
                'flex-1 flex flex-col items-center py-2.5 gap-0.5 no-underline transition-colors',
                loc.pathname === to || (to !== '/' && loc.pathname.startsWith(to))
                  ? 'text-hdb-green'
                  : 'text-gray-400'
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs font-bold">{label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  )
}
