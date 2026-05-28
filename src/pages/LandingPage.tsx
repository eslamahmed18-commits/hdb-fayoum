import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { UserCircle, ShieldCheck, Download, Share } from 'lucide-react'
import { LOGO_URL, APP_AUTHOR } from '../lib/branding'
import { isCloudEnabled } from '../lib/cloudSync'

function isMobile(): boolean {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
}

function isIOS(): boolean {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent)
}

function isStandalone(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches
    || (navigator as Navigator & { standalone?: boolean }).standalone === true
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
}

export default function LandingPage() {
  const nav = useNavigate()
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showIosHelp, setShowIosHelp] = useState(false)
  const installed = isStandalone()
  const mobile = isMobile()
  const cloud = isCloudEnabled()

  useEffect(() => {
    const h = (e: Event) => {
      e.preventDefault()
      setInstallPrompt(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', h)
    return () => window.removeEventListener('beforeinstallprompt', h)
  }, [])

  const handleInstall = async () => {
    if (isIOS()) {
      setShowIosHelp(true)
      return
    }
    if (installPrompt) {
      await installPrompt.prompt()
      setInstallPrompt(null)
      return
    }
    setShowIosHelp(true)
  }

  return (
    <div className="landing-screen">
      <div className="landing-bg" />

      <div className="relative z-10 flex flex-col items-center min-h-dvh px-5 py-6">
        <div className="landing-logo-wrap">
          <img src={LOGO_URL} alt="HDB" className="landing-logo" />
        </div>

        <h1 className="text-xl font-bold text-white text-center mt-4">بنك التعمير والإسكان</h1>
        <p className="text-white font-bold">فرع الفيوم — متابعة المستهدفات</p>

        {/* خطوة التثبيت — الأهم للموظف */}
        {!installed && (
          <div className="w-full max-w-sm mt-6 install-hero-card">
            <p className="text-lg font-bold text-hdb-gray text-center mb-1">
              📲 {mobile ? 'ثبّت التطبيق على موبايلك' : 'افتح من الموبايل للتثبيت'}
            </p>
            <p className="text-xs font-bold text-gray-500 text-center mb-4">
              {mobile
                ? 'خطوة واحدة — هيظهر في قائمة التطبيقات زي أي برنامج'
                : 'ابعت اللينk ده للموظف على واتساب ويفتحه من موبايله'}
            </p>

            {mobile && (
              <button type="button" className="install-hero-btn w-full" onClick={handleInstall}>
                <Download className="w-6 h-6" />
                {installPrompt ? 'تثبيت الآن' : 'كيف أثبّت؟'}
              </button>
            )}

            {mobile && isIOS() && (
              <p className="text-[11px] font-bold text-amber-700 bg-amber-50 rounded-lg p-2 mt-3 text-center">
                آيفون: Safari → مشاركة ⬆️ → Add to Home Screen
              </p>
            )}

            {!cloud && (
              <p className="text-[11px] font-bold text-red-600 bg-red-50 rounded-lg p-2 mt-3 text-center">
                ⚠️ الإدارة لسه ما نشرتش اللينk — شغّل «ابدأ-هنا.bat» مرة واحدة
              </p>
            )}
            {cloud && (
              <p className="text-[11px] font-bold text-green-700 bg-green-50 rounded-lg p-2 mt-3 text-center">
                ✅ متصل — بياناتك بتتشارك مع الفرع
              </p>
            )}
          </div>
        )}

        {installed && (
          <p className="text-white font-bold text-sm mt-4 bg-white/20 px-4 py-2 rounded-full">
            ✅ التطبيق مثبّت — اختر أدناه
          </p>
        )}

        <div className="w-full max-w-sm space-y-3 mt-5">
          <button className="entry-card entry-card-employee" onClick={() => nav('/employees')}>
            <div className="entry-icon-wrap entry-icon-employee">
              <UserCircle className="w-10 h-10" />
            </div>
            <div className="text-right flex-1">
              <p className="text-lg font-bold text-hdb-gray">موظف</p>
              <p className="text-sm font-bold text-gray-500">إدخال ومتابعة يومية</p>
            </div>
          </button>

          <button className="entry-card entry-card-admin" onClick={() => nav('/admin')}>
            <div className="entry-icon-wrap entry-icon-admin">
              <ShieldCheck className="w-10 h-10" />
            </div>
            <div className="text-right flex-1">
              <p className="text-lg font-bold text-hdb-gray">إدارة</p>
              <p className="text-sm font-bold text-gray-500">عرض وتقارير الفرع</p>
            </div>
          </button>
        </div>

        <div className="landing-footer mt-auto pt-6 w-full max-w-sm text-center space-y-2">
          <p className="landing-credit">{APP_AUTHOR}</p>
        </div>
      </div>

      {showIosHelp && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowIosHelp(false)} />
          <div className="relative w-full max-w-md bg-white rounded-2xl p-5 mb-4">
            <h3 className="text-lg font-bold text-hdb-gray mb-3 flex items-center gap-2">
              <Share className="w-5 h-5" /> تثبيت على الموبايل
            </h3>
            <div className="space-y-2 text-sm font-bold text-gray-600">
              <p><strong>أندرويد:</strong> Chrome → ⋮ → <strong>إضافة إلى الشاشة الرئيسية</strong></p>
              <p><strong>آيفون:</strong> Safari → ⬆️ → <strong>Add to Home Screen</strong></p>
            </div>
            <button className="w-full hdb-btn-primary mt-4" onClick={() => setShowIosHelp(false)}>تمام</button>
          </div>
        </div>
      )}
    </div>
  )
}
