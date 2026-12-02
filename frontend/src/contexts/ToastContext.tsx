import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react'

type ToastType = 'success' | 'error' | 'warning' | 'info'

interface Toast {
  id: string
  type: ToastType
  message: string
  title?: string
}

interface ToastContextType {
  showToast: (type: ToastType, message: string, title?: string) => void
  success: (message: string, title?: string) => void
  error: (message: string, title?: string) => void
  warning: (message: string, title?: string) => void
  info: (message: string, title?: string) => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback((type: ToastType, message: string, title?: string) => {
    const id = `toast-${Date.now()}-${Math.random()}`
    setToasts((prev) => [...prev.slice(-4), { id, type, message, title }])

    // Auto remove after 4.5 seconds
    setTimeout(() => removeToast(id), 4500)
  }, [removeToast])

  const success = useCallback((message: string, title?: string) => showToast('success', message, title), [showToast])
  const error = useCallback((message: string, title?: string) => showToast('error', message, title), [showToast])
  const warning = useCallback((message: string, title?: string) => showToast('warning', message, title), [showToast])
  const info = useCallback((message: string, title?: string) => showToast('info', message, title), [showToast])

  return (
    <ToastContext.Provider value={{ showToast, success, error, warning, info }}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within ToastProvider')
  }
  return context
}

function ToastContainer({ toasts, onRemove }: { toasts: Toast[]; onRemove: (id: string) => void }) {
  if (toasts.length === 0) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 top-16 z-[100] flex flex-col items-end gap-3 p-4 sm:p-6">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  )
}

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: (id: string) => void }) {
  const config = {
    success: {
      icon: CheckCircle,
      bgColor: 'bg-[#0f1f14]/95',
      borderColor: 'border-emerald-500/70',
      iconColor: 'text-emerald-400',
      titleColor: 'text-emerald-300',
      textColor: 'text-emerald-50',
    },
    error: {
      icon: XCircle,
      bgColor: 'bg-[#220e0e]/95',
      borderColor: 'border-red-500/70',
      iconColor: 'text-red-400',
      titleColor: 'text-red-300',
      textColor: 'text-red-50',
    },
    warning: {
      icon: AlertCircle,
      bgColor: 'bg-[#211a08]/95',
      borderColor: 'border-lambo-primary',
      iconColor: 'text-lambo-primary',
      titleColor: 'text-lambo-hover',
      textColor: 'text-lambo-secondary',
    },
    info: {
      icon: Info,
      bgColor: 'bg-[#12161f]/95',
      borderColor: 'border-sky-500/70',
      iconColor: 'text-sky-400',
      titleColor: 'text-sky-300',
      textColor: 'text-slate-100',
    },
  }

  const { icon: Icon, bgColor, borderColor, iconColor, titleColor, textColor } = config[toast.type]

  return (
    <div
      className={`pointer-events-auto flex w-full max-w-md items-start gap-3 rounded border ${borderColor} ${bgColor} px-4 py-3 shadow-2xl backdrop-blur-md animate-fadeIn`}
      role="alert"
    >
      <Icon size={20} className={`mt-0.5 shrink-0 ${iconColor}`} />
      <div className="flex-1 min-w-0">
        {toast.title && (
          <p className={`text-xs font-semibold uppercase tracking-wider ${titleColor} mb-0.5`}>
            {toast.title}
          </p>
        )}
        <p className={`text-sm leading-5 ${textColor} break-words`}>{toast.message}</p>
      </div>
      <button
        onClick={() => onRemove(toast.id)}
        className={`shrink-0 rounded p-1 transition-colors hover:bg-white/10 ${textColor}`}
        aria-label="Đóng thông báo"
      >
        <X size={16} />
      </button>
    </div>
  )
}
