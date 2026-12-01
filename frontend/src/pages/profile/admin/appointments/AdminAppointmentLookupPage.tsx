import { ScrollToTop } from '../../../../components/feedback'
import { Eyebrow } from '../../../../components/ui/Eyebrow'
import { SectionHeading } from '../../../../components/ui/SectionHeading'
import { AdminAppointmentLookupForm } from '../../../../features/profile/admin/appointments/components/AdminAppointmentLookupForm'

export default function AdminAppointmentLookupPage() {
    return (
        <>
            <ScrollToTop />
            <div className="min-h-screen bg-lambo-bold-black px-4 py-8 md:px-8">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-10">
                    <header>
                        <Eyebrow className="mb-2">Admin / Private Area</Eyebrow>
                        <SectionHeading as="h1">Yêu cầu & lịch hẹn</SectionHeading>
                        <p className="mt-3 text-base leading-6 text-lambo-hover">
                            Tra cứu yêu cầu theo mã để xem chi tiết và điều chuyển sang Dealer khác.
                        </p>
                    </header>
                    <AdminAppointmentLookupForm />
                </div>
            </div>
        </>
    )
}
