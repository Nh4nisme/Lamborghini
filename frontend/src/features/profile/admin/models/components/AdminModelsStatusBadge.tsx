import { CheckCircle2, AlertTriangle } from 'lucide-react'
import type { ModelStatus } from '../types'

interface AdminModelsStatusBadgeProps {
    status: ModelStatus
}

export function AdminModelsStatusBadge({ status }: AdminModelsStatusBadgeProps) {
    const isVisible = status === 'visible'
    const Icon = isVisible ? CheckCircle2 : AlertTriangle
    return (
        <span className="inline-flex items-center gap-1.5 border border-lambo-primary bg-lambo-bold-black px-2 py-1 font-barlow-text text-xs font-medium tracking-wide text-lambo-secondary">
            <Icon className="h-3.5 w-3.5 text-lambo-primary" />
            {isVisible ? 'Hiển thị' : 'Bản nháp'}
        </span>
    )
}
