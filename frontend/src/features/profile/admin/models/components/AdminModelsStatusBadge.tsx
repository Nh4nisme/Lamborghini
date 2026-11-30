import type { ModelStatus } from '../types'

interface AdminModelsStatusBadgeProps {
    status: string
}

export function AdminModelsStatusBadge({ status }: AdminModelsStatusBadgeProps) {
    const isVisible = status === 'HIEN_THI'
    
    return (
        <span
            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-barlow-text text-xs font-medium tracking-wide ${
                isVisible
                    ? 'border-green-500 bg-green-500/10 text-green-500'
                    : 'border-yellow-500 bg-yellow-500/10 text-yellow-500'
            }`}
        >
            <span className="h-2 w-2 rounded-full bg-current"></span>
            {isVisible ? 'Hiển thị' : 'Bản nháp'}
        </span>
    )
}
