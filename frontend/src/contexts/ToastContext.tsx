import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react'

type ToastType = 'success' | 'error' | 'warning' | 'info'

interface Toast {
  id: string
  type: ToastType
  message: string
}

interface ToastContextType {
  showToast: (type: ToastType, message: string) => void
  success: (message: string) => void
  error: (message: string) => void
  warning: (message: string) => void
  info: (message: string) => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback((type: ToastType, message: string) => {
    const id = `toast-${Date.now()}-${Math.random()}`
    setToasts((prev) => [...prev, { id, type, message }])

    // Auto remove after 4 seconds
    setTimeout(() => removeToast(id), 4000)
  }, [removeToast])

  const success = useCallback((message: string) => showToast('success', message), [showToast])
  const error = useCallback((message: string) => showToast('error', message), [showToast])
  const warning = useCallback((message: string) => showToast('warning', message), [showToast])
  const info = useCallback((message: string) => showToast('info', message), [showToast])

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
    <div className="pointer-events-none fixed inset-0 z-50 flex flex-col items-end justify-start gap-3 p-6">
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
      bgColor: 'bg-green-900/95',
      borderColor: 'border-green-500',
      iconColor: 'text-green-400',
      textColor: 'text-green-100',
    },
    error: {
      icon: XCircle,
      bgColor: 'bg-red-900/95',
      borderColor: 'border-red-500',
      iconColor: 'text-red-400',
      textColor: 'text-red-100',
    },
    warning: {
      icon: AlertCircle,
      bgColor: 'bg-yellow-900/95',
      borderColor: 'border-yellow-500',
      iconColor: 'text-yellow-400',
      textColor: 'text-yellow-100',
    },
    info: {
      icon: AlertCircle,
      bgColor: 'bg-blue-900/95',
      borderColor: 'border-blue-500',
      iconColor: 'text-blue-400',
      textColor: 'text-blue-100',
    },
  }

  const { icon: Icon, bgColor, borderColor, iconColor, textColor } = config[toast.type]

  return (
    <div
      className={`pointer-events-auto flex min-w-[320px] max-w-md items-start gap-3 rounded border ${borderColor} ${bgColor} px-4 py-3 shadow-lg backdrop-blur-sm animate-in slide-in-from-right-5 fade-in`}
      role="alert"
    >
      <Icon size={20} className={`mt-0.5 shrink-0 ${iconColor}`} />
      <p className={`flex-1 text-sm leading-6 ${textColor}`}>{toast.message}</p>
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
