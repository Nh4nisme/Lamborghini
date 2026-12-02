import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { ScrollToTop } from '../../../../components/feedback'
import {
    AppointmentDetailFooter,
    AppointmentDetailHeader,
    AppointmentSummary,
    DealerTransferForm,
    TransferHistory,
} from '../../../../features/profile/admin/appointments/components/AppointmentDetail'
import { useAdminAppointmentById, useAppointmentDealers, useTransferAppointment } from '../../../../features/profile/admin/appointments/hooks'
import { useToast } from '../../../../contexts/ToastContext'

export default function AdminAppointmentDetailPage() {
    const { id = '' } = useParams()
    const navigate = useNavigate()
    const toast = useToast()
    const { data: detail, isLoading, isError, error } = useAdminAppointmentById(parseInt(id))
    const { mutate: transfer, isPending } = useTransferAppointment()

    const handleTransferSubmit = (data: { maNvMoi: number; lyDo: string; notifyEmail: boolean }) => {
        transfer(
            { id: parseInt(id), request: { maNvMoi: data.maNvMoi, lyDo: data.lyDo } },
            {
                onSuccess: () => {
                    toast.success('Điều chuyển lịch hẹn và gửi thông báo cho Dealer mới thành công!', 'Điều chuyển thành công')
                },
                onError: (err: unknown) => {
                    const message = err instanceof Error && err.message ? err.message : 'Điều chuyển thất bại'
                    toast.error(message, 'Điều chuyển thất bại')
                },
            }
        )
    }

    const handleCancel = () => {
        navigate('/my-space/admin/appointments')
    }

    // Check if appointment can be transferred
    const canTransfer = detail && (detail.trangThai === 'CHO_XAC_NHAN' || detail.trangThai === 'DA_XAC_NHAN')
    const dealers = useAppointmentDealers(parseInt(id), Boolean(canTransfer))

    return (
        <>
            <ScrollToTop />
            <main className="min-h-screen bg-lambo-bold-black px-4 pb-8 pt-8 font-barlow-text sm:px-8 lg:pl-[25.55%] lg:pr-12">
                <div className="mx-auto max-w-[1024px]">
                    {/* Back Button */}
                    <button
                        onClick={handleCancel}
                        className="mb-6 flex items-center gap-2 text-sm font-medium text-lambo-hover transition-colors hover:text-lambo-primary"
                    >
                        <ArrowLeft size={16} />
                        Quay lại danh sách
                    </button>

                    {/* Loading State */}
                    {isLoading && (
                        <div className="flex items-center justify-center py-20">
                            <div className="h-12 w-12 animate-spin rounded-full border-4 border-lambo-primary border-t-transparent"></div>
                        </div>
                    )}

                    {/* Error State */}
                    {isError && (
                        <div className="rounded border border-red-500 bg-red-500/10 px-6 py-4 text-center">
                            <p className="font-semibold text-red-500">Lỗi khi tải dữ liệu</p>
                            <p className="mt-2 text-sm text-red-400">{error?.message || 'Vui lòng thử lại sau'}</p>
                            <button
                                onClick={handleCancel}
                                className="mt-4 h-10 bg-lambo-secondary px-5 text-sm font-semibold tracking-[0.04em] text-lambo-bold-black transition-colors hover:bg-lambo-hover"
                            >
                                QUAY LẠI
                            </button>
                        </div>
                    )}

                    {/* Content */}
                    {detail && (
                        <>
                            <AppointmentDetailHeader />
                            <div className="mt-[42px]">
                                <AppointmentSummary detail={detail} />
                            </div>
                            <div className="mt-[52px]">
                                <TransferHistory items={detail.lichSuDieuChuyen ?? []} />
                            </div>
                            {canTransfer ? (
                                <div className="mt-[52px]">
                                    <DealerTransferForm
                                        key={detail.dealerHienTai?.maNV ?? 'none'}
                                        currentDealer={detail.dealerHienTai?.hoTen || null}
                                        currentDealerId={detail.dealerHienTai?.maNV ?? null}
                                        dealers={dealers.data ?? []}
                                        dealersLoading={dealers.isLoading}
                                        dealersError={dealers.error?.message ?? null}
                                        onCancel={handleCancel}
                                        onSubmit={handleTransferSubmit}
                                        isPending={isPending}
                                    />
                                </div>
                            ) : (
                                <div className="mt-[52px]">
                                    <section aria-labelledby="transfer-disabled">
                                        <h2 id="transfer-disabled" className="text-[22px] font-semibold leading-7 text-lambo-secondary">
                                            PHÂN / ĐIỀU CHUYỂN DEALER
                                        </h2>
                                        <div className="mt-7 border border-lambo-pressed bg-lambo-tertiary p-6">
                                            <p className="text-sm text-lambo-hover">
                                                Chỉ có thể điều chuyển yêu cầu đang chờ xác nhận hoặc đã xác nhận.
                                            </p>
                                            <p className="mt-2 text-sm text-lambo-secondary">
                                                Trạng thái hiện tại: <span className="font-semibold">{detail.trangThai}</span>
                                            </p>
                                        </div>
                                    </section>
                                </div>
                            )}
                            <AppointmentDetailFooter />
                        </>
                    )}
                </div>
            </main>
        </>
    )
}
