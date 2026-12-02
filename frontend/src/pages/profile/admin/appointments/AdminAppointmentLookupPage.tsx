import { ScrollToTop } from '../../../../components/feedback'
import { Eyebrow } from '../../../../components/ui/Eyebrow'
import { SectionHeading } from '../../../../components/ui/SectionHeading'

export default function AdminAppointmentLookupPage() {
    return (
        <>
            <ScrollToTop />
            <div className="min-h-screen bg-lambo-bold-black px-4 py-8 md:px-8">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-10">
                    <header>
                        <Eyebrow className="mb-2">Admin / Khu vực riêng</Eyebrow>
                        <SectionHeading as="h1">Tra cứu yêu cầu</SectionHeading>
                        <p className="mt-3 text-base leading-6 text-lambo-hover">
                            Tính năng đang phát triển. Vui lòng sử dụng danh sách yêu cầu.
                        </p>
                    </header>
                </div>
            </div>
        </>
    )
}
