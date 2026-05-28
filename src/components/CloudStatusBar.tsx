import { useEffect, useState } from 'react'
import { Cloud, CloudOff, Wifi } from 'lucide-react'
import clsx from 'clsx'
import { getCloudStatus, isCloudEnabled, onCloudStatus, type CloudStatus } from '../lib/cloudSync'

const LABELS: Record<CloudStatus, string> = {
  offline: 'وضع محلي — البيانات على هذا الجهاز فقط',
  connecting: 'جاري الاتصال بالسحابة...',
  connected: '☁️ متصل — البيانات مشتركة بين كل الموظفين',
  error: '⚠️ تعذّر المزامنة — تحقق من الإنترنت'
}

export default function CloudStatusBar() {
  const [status, setStatus] = useState<CloudStatus>(getCloudStatus())
  const enabled = isCloudEnabled()

  useEffect(() => onCloudStatus(setStatus), [])

  if (!enabled) {
    return (
      <div className="cloud-status cloud-status-warn">
        <CloudOff className="w-4 h-4 shrink-0" />
        <span className="text-xs font-bold">
          التطبيق غير منشور على الإنترنت — الموظفون يحتاجون رابط سحابي (راجع SETUP-CLOUD.txt)
        </span>
      </div>
    )
  }

  return (
    <div className={clsx(
      'cloud-status',
      status === 'connected' && 'cloud-status-ok',
      status === 'error' && 'cloud-status-err',
      status === 'connecting' && 'cloud-status-wait'
    )}>
      {status === 'connected' ? <Cloud className="w-4 h-4 shrink-0" /> : <Wifi className="w-4 h-4 shrink-0" />}
      <span className="text-xs font-bold">{LABELS[status]}</span>
    </div>
  )
}
