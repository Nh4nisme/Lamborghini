import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import type { Appointment } from '../types'

interface Props {
    status: Appointment['status']
    statusLabel: string
}

export function AppointmentStatusBadge({ status, statusLabel }: Props) {
    const Icon = status === 'confirmed' || status === 'completed' ? CheckCircle2 : AlertTriangle

    return (
        <span
            className={`inline-flex min-h-6 items-center gap-2 whitespace-nowrap border bg-lambo-tertiary px-2 text-xs font-medium text-lambo-secondary ${
                status === 'confirmed' || status === 'completed' ? 'border-lambo-hover' : 'border-lambo-primary'
            }`}
        >
            <Icon size={14} className="text-lambo-primary" aria-hidden="true" />
            {statusLabel}
        </span>
    )
}
