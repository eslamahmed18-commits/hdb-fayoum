import clsx from 'clsx'
import { LOGO_URL } from '../lib/branding'

interface PageLogoProps {
  variant?: 'bar' | 'inline' | 'tab'
  /** kept for backwards-compat; the logo is always shown on a white pill */
  dark?: boolean
  className?: string
}

export default function PageLogo({ variant = 'bar', className }: PageLogoProps) {
  const h = variant === 'tab' ? 'h-7' : variant === 'inline' ? 'h-9' : 'h-11'

  if (variant === 'tab') {
    return (
      <div className={clsx('flex items-center justify-center mb-2', className)}>
        <span className="inline-flex items-center bg-white rounded-xl px-3 py-1.5 shadow-sm border border-white/60">
          <img src={LOGO_URL} alt="بنك التعمير والإسكان" className={clsx(h, 'w-auto object-contain')} />
        </span>
      </div>
    )
  }

  return (
    <div className={clsx('flex items-center justify-center', className)}>
      <span className={clsx(
        'inline-flex items-center gap-2 bg-white rounded-xl shadow-sm border border-white/60',
        variant === 'bar' ? 'px-4 py-2 mb-3' : 'px-3 py-1.5'
      )}>
        <img
          src={LOGO_URL}
          alt="بنك التعمير والإسكان"
          className={clsx(h, 'w-auto object-contain')}
        />
      </span>
    </div>
  )
}
