import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { ScrollToTop } from '../../../../components/feedback'
import { useAdminAppointmentById, useTransferAppointment } from '../../../../features/profile/admin/appointments/hooks'
import type { AppointmentDetailResponse } from '../../../../features/profile/admin/appointments/types'

function formatDateTime(dateString: string) {
    const date = new Date(dateString)
    return date.toLocaleString('vi-VN', { 
        hour: '2-digit', 
        minute: '2-digit', 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric' 
    })
}

function formatDate(dateString: string | null) {
    if (!dateString) return '-'
    const date = new Date(dateString)
    return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

const buttonClass = 'h-10 bg-lambo-secondary px-5 text-sm font-semibold tracking-[0.04em] text-lambo-bold-black transition-colors hover:bg-lambo-hover'

function AppointmentInfo({ detail }: { detail: AppointmentDetailResponse }) {
    const loaiMap: Record<string, string> = {
        LAI_THU: 'Lái thử',
        TU_VAN: 'Tư vấn',
        TU_VAN_TRAI_NGHIEM: 'Tư vấn & Trải nghiệm',
    }

    const trangThaiMap: Record<string, string> = {
        CHO_XAC_NHAN: 'Chờ xác nhận',
        DA_XAC_NHAN: 'Đã xác nhận',
        HOAN_THANH: 'Hoàn thành',
        TU_CHOI: 'Từ chối',
        HUY: 'Hủy',
    }

    return (
        <div className="border border-lambo-pressed bg-lambo-tertiary p-6">
            <h2 className="font-barlow text-2xl font-bold text-lambo-secondary">Thông tin yêu cầu</h2>
            <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between border-b border-lambo-pressed/50 pb-2">
                    <dt className="text-lambo-hover">Loại yêu cầu</dt>
                    <dd className="text-lambo-secondary">{loaiMap[detail.loaiLichHen || ''] || '-'}</dd>
                </div>
                <div className="flex justify-between border-b border-lambo-pressed/50 pb-2">
                    <dt className="text-lambo-hover">Trạng thái</dt>
                    <dd className="text-lambo-secondary">{trangThaiMap[detail.trangThai || ''] || '-'}</dd>
                </div>
                <div className="flex justify-between border-b border-lambo-pressed/50 pb-2">
                    <dt className="text-lambo-hover">Khách hàng</dt>
                    <dd className="text-lambo-secondary">{detail.hoTenLienHe}</dd>
                </div>
                <div className="flex justify-between border-b border-lambo-pressed/50 pb-2">
                    <dt className="text-lambo-hover">Email</dt>
                    <dd className="text-lambo-secondary">{detail.emailLienHe || '-'}</dd>
                </div>
                <div className="flex justify-between border-b border-lambo-pressed/50 pb-2">
                    <dt className="text-lambo-hover">Số điện thoại</dt>
                    <dd className="text-lambo-secondary">{detail.sdtLienHe || '-'}</dd>
                </div>
                <div className="flex justify-between border-b border-lambo-pressed/50 pb-2">
                    <dt className="text-lambo-hover">Mẫu xe</dt>
                    <dd className="text-lambo-secondary">{detail.tenXe}</dd>
                </div>
                <div className="flex justify-between border-b border-lambo-pressed/50 pb-2">
                    <dt className="text-lambo-hover">Showroom</dt>
                    <dd className="text-lambo-secondary">{detail.tenShowroom}</dd>
                </div>
                <div className="flex justify-between border-b border-lambo-pressed/50 pb-2">
                    <dt className="text-lambo-hover">Thời gian hẹn</dt>
                    <dd className="text-lambo-secondary">{formatDateTime(detail.thoiGianHen)}</dd>
                </div>
                <div className="flex justify-between border-b border-lambo-pressed/50 pb-2">
                    <dt className="text-lambo-hover">Ngày tạo</dt>
                    <dd className="text-lambo-secondary">{formatDateTime(detail.ngayTao)}</dd>
                </div>
                {detail.ghiChu && (
                    <div className="border-b border-lambo-pressed/50 pb-2">
                        <dt className="text-lambo-hover">Ghi chú</dt>
                        <dd className="mt-2 text-lambo-secondary">{detail.ghiChu}</dd>
                    </div>
                )}
                {detail.lyDoTuChoi && (
                    <div className="border-b border-lambo-pressed/50 pb-2">
                        <dt className="text-lambo-hover">Lý do từ chối</dt>
                        <dd className="mt-2 text-lambo-secondary">{detail.lyDoTuChoi}</dd>
                    </div>
                )}
                {detail.dealerHienTai && (
                    <>
                        <div className="flex justify-between border-b border-lambo-pressed/50 pb-2">
                            <dt className="text-lambo-hover">Dealer phụ trách</dt>
                            <dd className="text-lambo-secondary">{detail.dealerHienTai.hoTen}</dd>
                        </div>
                        <div className="flex justify-between border-b border-lambo-pressed/50 pb-2">
                            <dt className="text-lambo-hover">Email dealer</dt>
                            <dd className="text-lambo-secondary">{detail.dealerHienTai.email}</dd>
                        </div>
                    </>
                )}
            </dl>
        </div>
    )
}

function TransferHistory({ detail }: { detail: AppointmentDetailResponse }) {
    if (!detail.lichSuDieuChuyen || detail.lichSuDieuChuyen.length === 0) {
        return null
    }

    return (
        <div className="border border-lambo-pressed bg-lambo-tertiary p-6">
            <h2 className="font-barlow text-2xl font-bold text-lambo-secondary">Lịch sử điều chuyển</h2>
            <div className="mt-4 space-y-4">
                {detail.lichSuDieuChuyen.map((item, index) => (
                    <div key={index} className="border-l-2 border-lambo-primary pl-4">
                        <div className="text-sm text-lambo-hover">{formatDate(item.ngayDieuChuyen)}</div>
                        <div className="mt-1 text-lambo-secondary">
                            Từ <span className="font-semibold">{item.tenDealerCu}</span>
                            {item.tenDealerMoi && (
                                <>
                                    {' '}
                                    → <span className="font-semibold">{item.tenDealerMoi}</span>
                                </>
                            )}
                        </div>
                        {item.tenAdminXuLy && (
                            <div className="mt-1 text-xs text-lambo-hover">
                                Xử lý bởi: {item.tenAdminXuLy}
                            </div>
                        )}
                        {item.lyDoAdmin && (
                            <div className="mt-2 text-sm text-lambo-secondary">
                                Lý do: {item.lyDoAdmin}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    )
}

function TransferPanel({ detail }: { detail: AppointmentDetailResponse }) {
    const [maNvMoi, setMaNvMoi] = useState('')
    const [lyDo, setLyDo] = useState('')
    const { mutate: transfer, isPending } = useTransferAppointment()

    const canTransfer = detail.trangThai === 'CHO_XAC_NHAN' || detail.trangThai === 'DA_XAC_NHAN'

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!maNvMoi || !lyDo.trim()) {
            alert('Vui lòng nhập đầy đủ thông tin')
            return
        }

        transfer(
            { id: detail.maLichHen, request: { maNvMoi: parseInt(maNvMoi), lyDo: lyDo.trim() } },
            {
                onSuccess: () => {
                    alert('Điều chuyển thành công!')
                    setMaNvMoi('')
                    setLyDo('')
                },
                onError: (error) => {
                    alert('Điều chuyển thất bại: ' + error.message)
                },
            }
        )
    }

    if (!canTransfer) {
        return (
            <div className="border border-lambo-pressed bg-lambo-tertiary p-6">
                <h2 className="font-barlow text-2xl font-bold text-lambo-secondary">Điều chuyển</h2>
                <p className="mt-4 text-sm text-lambo-hover">
                    Chỉ có thể điều chuyển yêu cầu đang chờ xác nhận hoặc đã xác nhận.
                </p>
            </div>
        )
    }

    return (
        <div className="border border-lambo-pressed bg-lambo-tertiary p-6">
            <h2 className="font-barlow text-2xl font-bold text-lambo-secondary">Điều chuyển sang Dealer khác</h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <div>
                    <label htmlFor="maNvMoi" className="mb-2 block text-xs font-semibold tracking-[0.08em] text-lambo-hover">
                        MÃ DEALER MỚI
                    </label>
                    <input
                        id="maNvMoi"
                        type="number"
                        value={maNvMoi}
                        onChange={(e) => setMaNvMoi(e.target.value)}
                        className="w-full border border-lambo-pressed bg-lambo-bold-black p-2 text-sm text-lambo-secondary outline-none focus:border-lambo-hover"
                        placeholder="Nhập mã nhân viên"
                    />
                </div>
                <div>
                    <label htmlFor="lyDo" className="mb-2 block text-xs font-semibold tracking-[0.08em] text-lambo-hover">
                        LÝ DO ĐIỀU CHUYỂN
                    </label>
                    <textarea
                        id="lyDo"
                        value={lyDo}
                        onChange={(e) => setLyDo(e.target.value)}
                        rows={4}
                        maxLength={500}
                        className="w-full border border-lambo-pressed bg-lambo-bold-black p-2 text-sm text-lambo-secondary outline-none focus:border-lambo-hover"
                        placeholder="Nhập lý do điều chuyển (tối đa 500 ký tự)"
                    />
                    <div className="mt-1 text-xs text-lambo-hover">{lyDo.length}/500</div>
                </div>
                <button
                    type="submit"
                    disabled={isPending || !maNvMoi || !lyDo.trim()}
                    className={`${buttonClass} w-full disabled:opacity-50`}
                >
                    {isPending ? 'ĐANG XỬ LÝ...' : 'ĐIỀU CHUYỂN'}
                </button>
            </form>
        </div>
    )
}

export default function AdminAppointmentDetailPage() {
    const { id = '' } = useParams()
    const navigate = useNavigate()
    const { data: detail, isLoading, isError, error } = useAdminAppointmentById(parseInt(id))

    return (
        <>
            <ScrollToTop />
            <div className="min-h-screen bg-lambo-bold-black px-4 py-8 md:px-8">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-10">
                    {/* Header */}
                    <header>
                        <button
                            onClick={() => navigate('/my-space/admin/appointments')}
                            className="mb-4 flex items-center gap-2 text-sm text-lambo-hover hover:text-lambo-primary"
                        >
                            <ArrowLeft size={16} />
                            Quay lại danh sách
                        </button>
                        <p className="text-xs font-semibold tracking-[0.08em] text-lambo-primary">ADMIN / PRIVATE AREA</p>
                        <h1 className="mt-[14px] font-barlow text-[40px] font-bold leading-[1.08] text-lambo-secondary sm:text-5xl">
                            {detail ? detail.maYeuCau : `Yêu cầu #${id}`}
                        </h1>
                        <p className="mt-3 text-base leading-6 text-lambo-hover">
                            Chi tiết yêu cầu và lịch sử điều chuyển
                        </p>
                    </header>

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
                        </div>
                    )}

                    {/* Content */}
                    {detail && (
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                            <div className="flex flex-col gap-6">
                                <AppointmentInfo detail={detail} />
                                <TransferHistory detail={detail} />
                            </div>
                            <TransferPanel detail={detail} />
                        </div>
                    )}
                </div>
            </div>
        </>
    )
}

