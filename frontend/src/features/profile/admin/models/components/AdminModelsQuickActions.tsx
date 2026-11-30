import { useState } from 'react'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { useToggleModelStatus } from '../hooks'
import type { AdminModel } from '../types'

interface AdminModelsQuickActionsProps {
    model: AdminModel
}

export function AdminModelsQuickActions({ model }: AdminModelsQuickActionsProps) {
    const { toggleStatus, isLoading, error } = useToggleModelStatus()
    const [showSuccess, setShowSuccess] = useState(false)

    const handleToggle = async () => {
        try {
            await toggleStatus(model.id, model.status)
            setShowSuccess(true)
            setTimeout(() => setShowSuccess(false), 2000)
        } catch (err) {
            console.error('Toggle status failed:', err)
        }
    }

    const isVisible = model.status === 'visible'

    return (
        <div className="flex items-center gap-2">
            <button
                onClick={handleToggle}
                disabled={isLoading}
                className={`flex h-8 items-center gap-2 px-3 text-xs font-semibold uppercase tracking-wider transition-colors ${
                    isVisible
                        ? 'bg-green-600 hover:bg-green-700'
                        : 'bg-yellow-600 hover:bg-yellow-700'
                } text-white disabled:opacity-50`}
                title={isVisible ? 'Ẩn xe' : 'Hiển thị xe'}
            >
                {isLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : isVisible ? (
                    <Eye className="h-3.5 w-3.5" />
                ) : (
                    <EyeOff className="h-3.5 w-3.5" />
                )}
                {isVisible ? 'Ẩn' : 'Hiện'}
            </button>

            {showSuccess && <span className="text-xs text-green-500">✓ Đã cập nhật</span>}

            {error && (
                <span className="text-xs text-red-500" title={error.message}>
                    ✗ Lỗi
                </span>
            )}
        </div>
    )
}
