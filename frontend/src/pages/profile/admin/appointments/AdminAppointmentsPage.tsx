import { ScrollToTop } from '../../../../components/feedback'
import { Eyebrow } from '../../../../components/ui/Eyebrow'
import { SectionHeading } from '../../../../components/ui/SectionHeading'
import { AdminAppointmentTable } from '../../../../features/profile/admin/appointments/components/AdminAppointmentTable'
import { useAdminAppointments } from '../../../../features/profile/admin/appointments/hooks'
import { AdminError, AdminLoading } from '../../../../features/profile/admin/components/AdminQueryState'
import { AdminModelsTableFooter } from '../../../../features/profile/admin/models'
import { usePagination } from '../../../../features/profile/admin/usePagination'

export default function AdminAppointmentsPage() {
    const { data, isLoading, error } = useAdminAppointments()
    const { pageItems, footer } = usePagination(data ?? [])

    return (
        <>
            <ScrollToTop />
            <div className="min-h-screen bg-lambo-bold-black px-4 py-8 md:px-8">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
                    <header>
                        <Eyebrow className="mb-2">Admin / Private Area</Eyebrow>
                        <SectionHeading as="h1">Yêu cầu & lịch hẹn</SectionHeading>
                        <p className="mt-3 text-base leading-6 text-lambo-hover">
                            Toàn bộ yêu cầu trên mọi showroom, sắp theo mã từ LH-0001. Mở chi tiết để xem lịch sử và điều chuyển Dealer.
                        </p>
                    </header>

                    {isLoading && <AdminLoading label="Đang tải danh sách yêu cầu" />}
                    {error && <AdminError message={error.message} />}
                    {data?.length === 0 && (
                        <p role="status" className="border border-lambo-pressed bg-lambo-tertiary p-6 font-barlow-body text-lambo-primary/80">
                            Chưa có yêu cầu nào.
                        </p>
                    )}
                    {data && data.length > 0 && (
                        <>
                            <AdminAppointmentTable items={pageItems} />
                            <AdminModelsTableFooter {...footer} unit="yêu cầu" />
                        </>
                    )}
                </div>
            </div>
        </>
    )
}
