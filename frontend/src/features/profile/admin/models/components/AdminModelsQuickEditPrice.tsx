import { useState } from 'react'
import { DollarSign, Check, X } from 'lucide-react'
import { usePatchAdminModel } from '../hooks'
import type { AdminModel } from '../types'

interface AdminModelsQuickEditPriceProps {
    model: AdminModel
}

export function AdminModelsQuickEditPrice({ model }: AdminModelsQuickEditPriceProps) {
    const [isEditing, setIsEditing] = useState(false)
    const [price, setPrice] = useState('')
    const { mutate, isPending } = usePatchAdminModel()

    const handleStartEdit = () => {
        setPrice('')
        setIsEditing(true)
    }

    const handleSave = () => {
        const newPrice = parseInt(price)
        if (isNaN(newPrice) || newPrice < 0) {
            alert('Giá không hợp lệ')
            return
        }

        mutate(
            {
                maXe: model.id,
                data: { giaKhoiDiem: newPrice } as any,
            },
            {
                onSuccess: () => {
                    setIsEditing(false)
                    setPrice('')
                },
                onError: (error) => {
                    alert('Cập nhật giá thất bại: ' + error.message)
                },
            }
        )
    }

    const handleCancel = () => {
        setPrice('')
        setIsEditing(false)
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSave()
        } else if (e.key === 'Escape') {
            handleCancel()
        }
    }

    if (!isEditing) {
        return (
            <button
                onClick={handleStartEdit}
                className="flex items-center gap-1 text-sm text-lambo-secondary hover:text-lambo-primary transition-colors group"
                title="Click để sửa giá"
            >
                <DollarSign className="h-4 w-4" />
                <span className="group-hover:underline">Sửa giá</span>
            </button>
        )
    }

    return (
        <div className="flex items-center gap-2">
            <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Nhập giá mới (VNĐ)"
                className="w-40 bg-lambo-tertiary border border-lambo-primary px-2 py-1 text-sm text-lambo-secondary placeholder:text-lambo-primary/50 focus:outline-none focus:border-lambo-hover"
                disabled={isPending}
                autoFocus
            />
            <button
                onClick={handleSave}
                disabled={isPending}
                className="p-1 text-green-500 hover:text-green-400 disabled:opacity-50"
                title="Lưu (Enter)"
            >
                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            </button>
            <button
                onClick={handleCancel}
                disabled={isPending}
                className="p-1 text-red-500 hover:text-red-400 disabled:opacity-50"
                title="Hủy (Esc)"
            >
                <X className="h-4 w-4" />
            </button>
        </div>
    )
}

function Loader2({ className }: { className?: string }) {
    return (
        <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
    )
}
