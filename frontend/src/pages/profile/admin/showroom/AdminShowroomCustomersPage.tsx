import { ScrollToTop } from '../../../../components/feedback'

export default function AdminShowroomCustomersPage() {
    return (
        <>
            <ScrollToTop />
            <div className="min-h-screen bg-lambo-bold-black px-4 py-8 md:px-8">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-10">
                    <header>
                        <p className="text-xs font-semibold tracking-[0.08em] text-lambo-primary">ADMIN SHOWROOM / PRIVATE AREA</p>
                        <h1 className="mt-[14px] font-barlow text-[40px] font-bold leading-[1.08] text-lambo-secondary sm:text-5xl">
                            Tài khoản - Showroom
                        </h1>
                        <p className="mt-3 text-base leading-6 text-lambo-hover">
                            Danh sách tài khoản có lịch hẹn tại các showroom bạn quản lý.
                        </p>
                    </header>

                    <div className="rounded border border-lambo-pressed bg-lambo-tertiary p-6">
                        <p className="text-lambo-secondary">Tính năng đang phát triển...</p>
                    </div>
                </div>
            </div>
        </>
    )
}
