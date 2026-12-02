import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../../../../components/ui/Button'
import { AppointmentStatusBadge } from '../../../user/appointment/components/AppointmentStatusBadge'
import { dealerDetailApi } from '../../appointmentDetail/api'
import { formatTieuDe } from '../../../user/appointment/types'
import { formatDealerSchedule, type DealerAppointmentDTO } from '../types'

// Nhãn nút đã khóa theo trạng thái thật, tránh lịch bị từ chối/hủy vẫn ghi "Đã duyệt"
const HANDLED_LABEL: Record<string, string> = {
    DA_XAC_NHAN: 'Đã duyệt',
    TU_CHOI: 'Đã từ chối',
    HUY: 'Đã hủy',
    DA_HUY: 'Đã hủy',
    HOAN_THANH: 'Hoàn tất',
    HOAN_TAT: 'Hoàn tất',
}

interface DealerAppointmentRowProps {
    appointment: DealerAppointmentDTO
    striped: boolean
}

export function DealerAppointmentRow({ appointment, striped }: DealerAppointmentRowProps) {
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const [isConfirming, setIsConfirming] = useState(false)
    const isPending = appointment.trangThai === 'CHO_XAC_NHAN'

    const handleConfirm = async () => {
        setIsConfirming(true)
        try {
            await dealerDetailApi.confirmAppointment(appointment.maLichHen)
            await queryClient.invalidateQueries({ queryKey: ['dealer-appointments'] })
        } finally {
            setIsConfirming(false)
        }
    }

    return (
        <article
            className={`grid grid-cols-1 items-center gap-4 border border-lambo-pressed p-5 md:grid-cols-[110px_minmax(0,1.4fr)_minmax(0,1fr)_140px_340px] md:gap-6 md:px-4 ${striped ? 'bg-lambo-tertiary' : 'bg-lambo-bold-black'}`}
        >
            <div className="font-barlow text-sm text-lambo-primary">{appointment.maYeuCau}</div>

            <div className="min-w-0">
                <h3 className="truncate font-barlow text-sm font-medium tracking-[0.04em] text-lambo-secondary">
                    {appointment.tenKhachHang}
                </h3>
                <p className="mt-1 font-barlow text-xs text-lambo-hover">{formatTieuDe(appointment.tieuDe)}</p>
            </div>

            <div className="font-barlow text-sm text-lambo-secondary">{formatDealerSchedule(appointment)}</div>

            <div>
                <AppointmentStatusBadge status={appointment.trangThai} />
            </div>

            <div className="grid grid-cols-3 gap-2">
                <Button
                    variant="light"
                    size="sm"
                    className="w-full"
                    onClick={() => navigate(`/my-space/dealer/appointment/${appointment.maLichHen}`)}
                >
                    Chi tiết
                </Button>
                {isPending ? (
                    <Button
                        variant="primary"
                        size="sm"
                        className="w-full"
                        onClick={handleConfirm}
                        disabled={isConfirming}
                    >
                        {isConfirming ? 'Đang duyệt...' : 'Xác nhận'}
                    </Button>
                ) : (
                    <Button variant="light" size="sm" className="w-full" disabled>
                        {HANDLED_LABEL[appointment.trangThai] ?? 'Đã xử lý'}
                    </Button>
                )}
                <Button
                    variant="light"
                    size="sm"
                    className="w-full"
                    onClick={() => navigate(`/my-space/dealer/appointment/${appointment.maLichHen}/refuse`)}
                    disabled={!isPending}
                >
                    Từ chối
                </Button>
            </div>
        </article>
    )
}
