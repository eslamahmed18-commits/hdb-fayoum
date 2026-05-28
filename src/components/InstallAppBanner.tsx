import { useEffect, useState } from 'react'
import { Download, X, Smartphone } from 'lucide-react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

function isIOS(): boolean {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as unknown as { MSStream?: unknown }).MSStream
}

function isStandalone(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches
    || (navigator as Navigator & { standalone?: boolean }).standalone === true
}

export default function InstallAppBanner() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [dismissed, setDismissed] = useState(() =>
    localStorage.getItem('hdb-install-dismissed') === '1'
  )
  const [showIosHelp, setShowIosHelp] = useState(false)

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setDeferred(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  if (isStandalone() || dismissed) return null

  const dismiss = () => {
    localStorage.setItem('hdb-install-dismissed', '1')
    setDismissed(true)
  }

  const install = async () => {
    if (isIOS()) {
      setShowIosHelp(true)
      return
    }
    if (!deferred) {
      setShowIosHelp(true)
      return
    }
    await deferred.prompt()
    setDeferred(null)
  }

  return (
    <>
      <div className="install-banner">
        <div className="flex items-start gap-3">
          <div className="install-banner-icon">
            <Smartphone className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-sm text-hdb-gray">📲 ثبّت التطبيق على الموبايل</p>
            <p className="text-xs font-bold text-gray-500 mt-0.5">
              من نت الداتا — افتح الرابط وثبّته على الشاشة الرئيسية
            </p>
            <button type="button" className="install-banner-btn mt-2" onClick={install}>
              <Download className="w-4 h-4" /> تثبيت التطبيق
            </button>
          </div>
          <button type="button" className="text-gray-400 p-1" onClick={dismiss} aria-label="إغلاق">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showIosHelp && (
        <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-4">
          <div className="absolute inset-0 bg-hdb-gray/60" onClick={() => setShowIosHelp(false)} />
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border-2 border-hdb-green/30 p-5">
            <h3 className="text-lg font-bold text-hdb-gray mb-3">📲 تثبيت على iPhone / Android</h3>
            <div className="space-y-3 text-sm font-bold text-gray-600">
              <p><strong>أندرويد (Chrome):</strong> قائمة ⋮ → «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق»</p>
              <p><strong>iPhone (Safari):</strong> زر المشاركة ⬆️ → «Add to Home Screen»</p>
              <p className="text-xs text-gray-400">⚠️ لازم تفتح الرابط من Safari على الآيفون (مش Chrome)</p>
              <p className="text-xs text-hdb-green bg-green-50 rounded-lg p-2">
                📶 افتح <strong>رابط الإنترنت</strong> اللي هتاخده من الإدارة (مثلاً https://hdb-fayoum.vercel.app) من <strong>نت الداتا</strong> أو الواي‑فاي — ثبّته على الشاشة الرئيسية
              </p>
            </div>
            <button className="w-full hdb-btn-primary mt-4" onClick={() => setShowIosHelp(false)}>فهمت</button>
          </div>
        </div>
      )}
    </>
  )
}
