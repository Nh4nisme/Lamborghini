import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Eyebrow } from '../../../../../components/ui/Eyebrow'
import { SectionHeading } from '../../../../../components/ui/SectionHeading'
import { AppointmentStatusBadge } from '../../../user/appointment/components/AppointmentStatusBadge'
import { formatDate, type AdminAppointmentDetail } from '../types'

export function AdminAppointmentHeader({ detail }: { detail: AdminAppointmentDetail }) {
    return (
        <header>
            <Link
                to="/my-space/admin/appointments"
                className="mb-6 inline-flex items-center gap-2 font-barlow text-xs font-semibold uppercase tracking-[0.12em] text-lambo-primary transition-colors hover:text-lambo-hover focus:outline-none focus-visible:ring-1 focus-visible:ring-lambo-hover"
            >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Yêu cầu & lịch hẹn
            </Link>
            <Eyebrow className="mb-2">Admin / Private Area</Eyebrow>
            <SectionHeading as="h1">Chi tiết yêu cầu</SectionHeading>

            <div className="mt-6 flex flex-wrap items-center gap-4">
                <AppointmentStatusBadge status={detail.trangThai} />
                <span className="font-barlow text-xs font-semibold uppercase tracking-[0.08em] text-lambo-primary">
                    {detail.maYeuCau} / Gửi {formatDate(detail.ngayTao)}
                </span>
            </div>
        </header>
    )
}
