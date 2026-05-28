import clsx from 'clsx'
import { LOGO_URL } from '../lib/branding'

interface PageLogoProps {
  variant?: 'bar' | 'inline' | 'tab'
  /** kept for backwards-compat; the logo is always shown on a white pill */
  dark?: boolean
  className?: string
}

export default function PageLogo({ variant = 'bar', className }: PageLogoProps) {
  const h = variant === 'tab' ? 'h-6' : variant === 'inline' ? 'h-7' : 'h-8'

  if (variant === 'tab') {
    return (
      <div className={clsx('flex items-center justify-center mb-2', className)}>
        <span className="inline-flex items-center bg-white rounded-lg px-2.5 py-1 shadow-sm border border-black/5">
          <img src={LOGO_URL} alt="بنك التعمير والإسكان" className={clsx(h, 'w-auto object-contain')} />
        </span>
      </div>
    )
  }

  return (
    <div className={clsx('flex items-center justify-center', className)}>
      <span className={clsx(
        'inline-flex items-center gap-2 bg-white rounded-lg shadow-sm border border-black/5',
        variant === 'bar' ? 'px-3 py-1.5 mb-3' : 'px-2.5 py-1'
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
