import { useParams } from 'react-router-dom'
import { ScrollToTop } from '../../../../components/feedback'
import { AdminAppointmentHeader } from '../../../../features/profile/admin/appointments/components/AdminAppointmentHeader'
import { AdminAppointmentInfo } from '../../../../features/profile/admin/appointments/components/AdminAppointmentInfo'
import { AdminTransferHistory } from '../../../../features/profile/admin/appointments/components/AdminTransferHistory'
import { AdminTransferPanel } from '../../../../features/profile/admin/appointments/components/AdminTransferPanel'
import { useAdminAppointmentDetail } from '../../../../features/profile/admin/appointments/hooks'
import { AdminError, AdminLoading } from '../../../../features/profile/admin/components/AdminQueryState'

export default function AdminAppointmentDetailPage() {
    const { id = '' } = useParams()
    const { data, isLoading, error } = useAdminAppointmentDetail(Number(id))

    return (
        <>
            <ScrollToTop />
            <div className="min-h-screen bg-lambo-bold-black px-4 py-8 md:px-8">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-10">
                    {isLoading && <AdminLoading label="Đang tải chi tiết yêu cầu" />}
                    {!isLoading && !data && <AdminError message={error?.message ?? 'Mã yêu cầu không hợp lệ.'} />}
                    {data && (
                        <>
                            <AdminAppointmentHeader detail={data} />
                            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                                <div className="flex flex-col gap-6">
                                    <AdminAppointmentInfo detail={data} />
                                    <AdminTransferHistory history={data.lichSuDieuChuyen} />
                                </div>
                                <AdminTransferPanel detail={data} />
                            </div>
                        </>
                    )}
                </div>
            </div>
        </>
    )
}
