import { X, AlertCircle } from 'lucide-react'
import { useEffect } from 'react'

interface ConfirmDialogProps {
    isOpen: boolean
    onClose: () => void
    onConfirm: () => void
    headerTitle?: string
    title: string
    message: string
    confirmText?: string
    cancelText?: string
    variant?: 'danger' | 'warning' | 'info'
}

export function ConfirmDialog({
    isOpen,
    onClose,
    onConfirm,
    headerTitle = 'Cảnh báo',
    title,
    message,
    confirmText = 'Xác nhận',
    cancelText = 'Hủy',
    variant = 'danger',
}: ConfirmDialogProps) {
    // Close on ESC key
    useEffect(() => {
        if (!isOpen) return

        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose()
        }

        document.addEventListener('keydown', handleEscape)
        return () => document.removeEventListener('keydown', handleEscape)
    }, [isOpen, onClose])

    // Prevent body scroll when dialog is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden'
        } else {
            document.body.style.overflow = ''
        }
        return () => {
            document.body.style.overflow = ''
        }
    }, [isOpen])

    if (!isOpen) return null

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) onClose()
    }

    const getIconColor = () => {
        switch (variant) {
            case 'danger':
                return 'text-red-500'
            case 'warning':
                return 'text-lambo-primary'
            case 'info':
                return 'text-blue-500'
        }
    }

    return (
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm"
            onClick={handleBackdropClick}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            aria-describedby="confirm-dialog-description"
        >
            {/* Dialog Box */}
            <div
                className="relative w-full max-w-md mx-4 bg-lambo-dark-light border-2 border-lambo-primary/30 rounded-sm animate-in fade-in-0 zoom-in-95 duration-200"
                role="document"
            >
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-lambo-primary/20">
                    <h2
                        id="confirm-dialog-title"
                        className="text-xs font-bold tracking-widest uppercase text-lambo-primary font-family-barlow"
                    >
                        {headerTitle}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-1 text-gray-400 hover:text-white transition-colors"
                        aria-label="Đóng dialog"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Content */}
                <div className="px-6 py-6">
                    {/* Icon + Title */}
                    <div className="flex items-start gap-3 mb-4">
                        <AlertCircle className={`w-5 h-5 mt-0.5 flex-shrink-0 ${getIconColor()}`} />
                        <div className="flex-1">
                            <h3
                                id="confirm-dialog-description"
                                className="text-base font-semibold text-white mb-2"
                            >
                                {title}
                            </h3>
                            <p className="text-sm text-gray-400 leading-relaxed">
                                {message}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex flex-col gap-2 px-6 py-4 border-t border-lambo-primary/20">
                    {/* Primary Action (Danger/Warning) */}
                    <button
                        onClick={() => {
                            onConfirm()
                            onClose()
                        }}
                        className="w-full px-4 py-3 text-sm font-bold tracking-wider uppercase bg-lambo-primary hover:bg-lambo-hover active:bg-lambo-pressed text-lambo-bold-black transition-all duration-200"
                        autoFocus
                    >
                        {confirmText}
                    </button>

                    {/* Secondary Action (Cancel) */}
                    <button
                        onClick={onClose}
                        className="w-full px-4 py-3 text-sm font-bold tracking-wider uppercase border-2 border-white/20 hover:border-white hover:bg-white/5 text-white transition-all duration-200"
                    >
                        {cancelText}
                    </button>
                </div>
            </div>
        </div>
    )
}
