import { Check, X } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Button } from '../../../../../components/ui/Button'
import { useToast } from '../../../../../contexts/ToastContext'
import { NOTIFICATIONS_QUERY_KEY } from '../../../../notifications'
import { AppointmentStatusBadge } from '../../../user/appointment/components/AppointmentStatusBadge'
import { dealerDetailApi } from '../api'
import { formatMaDealer, type DealerAppointmentDetailDTO } from '../types'

interface DealerAppointmentResponsePanelProps {
    detail: DealerAppointmentDetailDTO
}

export function DealerAppointmentResponsePanel({ detail }: DealerAppointmentResponsePanelProps) {
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const toast = useToast()
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)
    // Chỉ lịch đang chờ mới cần phản hồi; đã xác nhận / từ chối / hủy / hoàn tất thì chỉ hiện trạng thái
    const daXuLy = detail.trangThai !== 'CHO_XAC_NHAN'

    const handleConfirm = async () => {
        setIsSubmitting(true)
        setError(null)
        setSuccess(false)
        try {
            await dealerDetailApi.confirmAppointment(detail.maLichHen)
            setSuccess(true)
            toast.success(`Đã xác nhận lịch hẹn ${detail.maYeuCau}`, 'Xác nhận thành công')
            queryClient.invalidateQueries({ queryKey: ['dealer-appointments'] })
            queryClient.invalidateQueries({ queryKey: ['dealer-appointment-detail', String(detail.maLichHen)] })
            queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY })
            setTimeout(() => navigate('/my-space/dealer/appointment'), 1200)
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'Không thể xác nhận lịch hẹn. Vui lòng thử lại.'
            setError(msg)
            toast.error(msg)
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <section className="flex flex-col border border-lambo-pressed bg-lambo-tertiary p-6">
            <h2 className="font-barlow-condensed text-[28px] font-semibold uppercase leading-8 text-lambo-secondary">
                Phản hồi yêu cầu
            </h2>

            {daXuLy ? (
                <div className="mt-6 flex flex-col gap-4">
                    <div>
                        <AppointmentStatusBadge status={detail.trangThai} />
                    </div>
                    <p className="font-barlow text-base leading-6 text-lambo-hover">
                        {detail.trangThai === 'DA_XAC_NHAN'
                            ? 'Lịch hẹn đã được xác nhận, không cần phản hồi thêm.'
                            : 'Lịch hẹn đã được xử lý, không thể xác nhận hoặc từ chối nữa.'}
                    </p>
                </div>
            ) : (
                <>
                    <p className="mt-4 font-barlow text-base leading-6 text-lambo-hover">
                        Kiểm tra lịch của showroom trước khi xác nhận.
                    </p>

                    <div className="mt-auto flex flex-col gap-4 pt-10">
                        {error && (
                            <div className="border border-red-800 bg-red-950/40 p-3 text-sm text-red-300">
                                {error}
                            </div>
                        )}
                        {success && (
                            <div className="border border-emerald-800 bg-emerald-950/40 p-3 text-sm text-emerald-300">
                                Xác nhận lịch hẹn thành công
                            </div>
                        )}
                        <Button
                            size="md"
                            variant="primary"
                            className="w-full justify-center"
                            icon={<Check className="h-4 w-4" />}
                            iconPosition="left"
                            onClick={handleConfirm}
                            disabled={isSubmitting || success}
                        >
                            {isSubmitting ? 'Đang xử lý...' : 'Xác nhận lịch hẹn'}
                        </Button>
                        <Button
                            size="md"
                            variant="light"
                            className="w-full justify-center"
                            icon={<X className="h-4 w-4" />}
                            iconPosition="left"
                            onClick={() => navigate(`/my-space/dealer/appointment/${detail.maLichHen}/refuse`)}
                            disabled={isSubmitting || success}
                        >
                            Từ chối lịch hẹn
                        </Button>
                    </div>
                </>
            )}

            <p className="mt-6 font-barlow text-sm leading-5 text-lambo-secondary">
                Dealer phụ trách
                <br />
                {detail.tenDealer ? `${detail.tenDealer} · ${formatMaDealer(detail.maDealer)}` : 'Chưa có Dealer tiếp nhận'}
            </p>
        </section>
    )
}
