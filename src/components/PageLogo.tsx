import clsx from 'clsx'
import { LOGO_URL } from '../lib/branding'

interface PageLogoProps {
  variant?: 'bar' | 'inline' | 'tab'
  dark?: boolean
  className?: string
}

export default function PageLogo({ variant = 'bar', dark = false, className }: PageLogoProps) {
  const h = variant === 'tab' ? 'h-7' : variant === 'inline' ? 'h-9' : 'h-11'

  if (variant === 'tab') {
    return (
      <div className={clsx('flex items-center justify-center gap-1.5 mb-2', className)}>
        <img
          src={LOGO_URL}
          alt="HDB"
          className={clsx(h, 'w-auto object-contain page-logo-img', !dark && 'page-logo-on-green')}
        />
      </div>
    )
  }

  return (
    <div className={clsx(
      'flex items-center justify-center gap-2',
      variant === 'bar' && 'page-logo-bar py-2.5 mb-3',
      className
    )}>
      <img
        src={LOGO_URL}
        alt="بنك التعمير والإسكان"
        className={clsx(
          h, 'w-auto object-contain page-logo-img',
          dark ? 'brightness-0 invert' : 'page-logo-on-green'
        )}
      />
      {variant === 'bar' && (
        <span className={clsx('text-xs font-bold', dark ? 'text-white/90' : 'text-white')}>
          بنك التعمير والإسكان — الفيوم
        </span>
      )}
    </div>
  )
}
