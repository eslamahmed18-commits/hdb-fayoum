import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

interface Props {
  to?: string
  label?: string
  onClick?: () => void
  dark?: boolean
}

export default function BackButton({ to = '/', label = 'رجوع', onClick, dark }: Props) {
  const nav = useNavigate()

  return (
    <button
      className={`back-btn ${dark ? 'back-btn-dark' : ''}`}
      onClick={() => { onClick?.(); nav(to) }}
    >
      <ArrowRight className="w-5 h-5" />
      <span>{label}</span>
    </button>
  )
}
