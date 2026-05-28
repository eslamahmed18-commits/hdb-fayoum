import { X } from 'lucide-react'
import clsx from 'clsx'

interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: 'default' | 'danger'
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmDialog({
  open, title, message, confirmLabel = 'تأكيد', cancelLabel = 'إلغاء',
  variant = 'default', onConfirm, onCancel
}: ConfirmDialogProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="absolute inset-0 bg-hdb-gray/60 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border-2 border-hdb-green/30 overflow-hidden animate-in">
        <div className="bg-hdb-green px-5 py-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">{title}</h3>
          <button onClick={onCancel} className="p-1 rounded-lg hover:bg-white/20">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>
        <div className="p-5">
          <p className="text-base font-bold text-hdb-gray leading-relaxed whitespace-pre-line">{message}</p>
        </div>
        <div className="px-5 pb-5 flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 hdb-btn-outline py-3"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className={clsx(
              'flex-1 hdb-btn py-3',
              variant === 'danger' ? 'bg-red-600 text-white hover:bg-red-700' : 'hdb-btn-primary'
            )}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
