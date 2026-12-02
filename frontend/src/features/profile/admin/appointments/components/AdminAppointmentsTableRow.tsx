import type { Appointment } from '../types'
import { AppointmentStatusBadge } from './AppointmentStatusBadge'

interface Props {
    appointment: Appointment
    striped: boolean
    onSelect: (appointment: Appointment) => void
    viewOnly?: boolean // true = chỉ xem, button hiển thị "CHI TIẾT"
}

const buttonClass =
    'h-10 w-full bg-lambo-secondary text-sm font-bold uppercase tracking-wider text-lambo-bold-black transition-colors hover:bg-lambo-hover active:bg-lambo-pressed'

export function AdminAppointmentsTableRow({ appointment, striped, onSelect, viewOnly = false }: Props) {
    // SUPER_ADMIN: chỉ xem, không phân công
    const buttonText = viewOnly ? 'CHI TIẾT' : (appointment.status === 'unassigned' ? 'PHÂN CÔNG' : 'CHI TIẾT')
    
    return (
        <tr
            className={`h-20 border border-lambo-pressed text-sm text-lambo-secondary ${
                striped ? 'bg-lambo-tertiary' : 'bg-lambo-bold-black'
            }`}
        >
            <td className="px-4">
                <div className="text-lg font-semibold leading-6">{appointment.code}</div>
                <div className="mt-2 text-xs leading-4 text-lambo-primary">{appointment.subject}</div>
            </td>
            <td className="px-4">{appointment.customer}</td>
            <td className="px-4">{appointment.dealer}</td>
            <td className="px-4">
                <AppointmentStatusBadge status={appointment.status} statusLabel={appointment.statusLabel} />
            </td>
            <td className="px-4">
                <button type="button" onClick={() => onSelect(appointment)} className={buttonClass}>
                    {buttonText}
                </button>
            </td>
        </tr>
    )
}
