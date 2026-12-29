import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { useToast } from '../../context/ToastContext'

const VARIANT_STYLES = {
  success: {
    container: 'border-emerald-500/40 bg-navy-850/95 text-emerald-100',
    icon: CheckCircle2,
    iconColor: 'text-emerald-400',
  },
  error: {
    container: 'border-rose-500/40 bg-navy-850/95 text-rose-100',
    icon: AlertCircle,
    iconColor: 'text-rose-400',
  },
  info: {
    container: 'border-electric-400/40 bg-navy-850/95 text-slate-100',
    icon: Info,
    iconColor: 'text-electric-400',
  },
}

export default function ToastContainer() {
  const { toasts, dismissToast } = useToast()
  if (toasts.length === 0) return null

  return (
    <div
      className="fixed bottom-5 right-5 z-[100] flex w-[calc(100vw-2.5rem)] max-w-sm flex-col gap-2.5"
      aria-live="polite"
      aria-label="Notifications"
    >
      {toasts.map((item) => {
        const style = VARIANT_STYLES[item.variant] || VARIANT_STYLES.info
        const Icon = style.icon
        return (
          <div
            key={item.id}
            role="status"
            className={`flex items-start gap-3 rounded-xl border p-3.5 shadow-2xl backdrop-blur-xl animate-fade-up ${style.container}`}
          >
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`} />
            <p className="flex-1 text-sm leading-snug">{item.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(item.id)}
              className="rounded p-0.5 text-slate-400 transition-colors hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
