import type { Appointment } from '../types'
import { AdminAppointmentsTableRow } from './AdminAppointmentsTableRow'

const COLUMNS = ['YÊU CẦU', 'KHÁCH HÀNG', 'DEALER', 'TRẠNG THÁI', 'THAO TÁC']

interface Props {
    appointments: Appointment[]
    onSelect: (appointment: Appointment) => void
    viewOnly?: boolean // true = chỉ xem, không thao tác (SUPER_ADMIN)
}

export function AdminAppointmentsTable({ appointments, onSelect, viewOnly = false }: Props) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] table-fixed border-collapse text-left">
                <colgroup>
                    <col className="w-[17.6%]" />
                    <col className="w-[21.5%]" />
                    <col className="w-[20%]" />
                    <col className="w-[18.4%]" />
                    <col className="w-[22.5%]" />
                </colgroup>
                <thead className="h-12 border border-lambo-pressed bg-lambo-tertiary text-sm font-medium tracking-[0.01em] text-lambo-hover">
                    <tr>
                        {COLUMNS.map((label) => (
                            <th key={label} className="px-4 font-medium">
                                {label}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {appointments.map((appointment, index) => (
                        <AdminAppointmentsTableRow
                            key={appointment.id}
                            appointment={appointment}
                            striped={index % 2 === 1}
                            onSelect={onSelect}
                            viewOnly={viewOnly}
                        />
                    ))}
                </tbody>
            </table>
            {appointments.length === 0 && (
                <div className="border border-t-0 border-lambo-pressed p-8 text-center text-sm text-lambo-secondary">
                    Không tìm thấy yêu cầu phù hợp.
                </div>
            )}
        </div>
    )
}
