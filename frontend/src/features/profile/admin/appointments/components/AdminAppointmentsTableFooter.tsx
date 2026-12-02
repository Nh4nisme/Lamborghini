import { AdminModelsTableFooter } from '../../models/components/AdminModelsTableFooter'

interface Props {
    page: number
    pageCount: number
    from: number
    to: number
    total: number
    onPageChange: (page: number) => void
}

export function AdminAppointmentsTableFooter(props: Props) {
    return (
        <div className="mt-9">
            <AdminModelsTableFooter {...props} unit="yêu cầu & lịch hẹn" />
        </div>
    )
}
