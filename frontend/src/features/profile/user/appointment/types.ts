export type AppointmentStatus =
    | 'DA_XAC_NHAN'
    | 'CHO_XAC_NHAN'
    | 'HOAN_TAT'
    | 'HOAN_THANH'
    | 'DA_HUY'
    | 'HUY'
    | 'TU_CHOI'
    // Chỉ dùng để hiển thị: lịch chờ xác nhận mà đã qua giờ hẹn
    | 'QUA_HAN'

export type AppointmentTab = 'UPCOMING' | 'COMPLETED' | 'CANCELLED'

// ===== Dùng chung cho trang lịch hẹn của khách hàng, dealer, admin =====

export const LOAI_LICH_HEN_LABEL: Record<string, string> = {
    TU_VAN: 'Tư vấn',
    LAI_THU: 'Lái thử',
    TU_VAN_TRAI_NGHIEM: 'Tư vấn và lái thử',
}

export const formatLoaiLichHen = (loai: string | null | undefined) => (loai ? LOAI_LICH_HEN_LABEL[loai] ?? loai : '')

/** Backend ghép tiêu đề dạng "TU_VAN - Revuelto" -> "Tư vấn · Revuelto" */
export function formatTieuDe(tieuDe: string | null | undefined) {
    if (!tieuDe) return ''
    const [loai, ...rest] = tieuDe.split(' - ')
    return rest.length > 0 ? `${formatLoaiLichHen(loai)} · ${rest.join(' - ')}` : tieuDe
}

/** Cấu hình xe gắn với lịch hẹn (lich_hen.ma_cau_hinh) */
export interface CauHinhLichHenDTO {
    maCauHinh: number
    tenCauHinh: string
    maChiaSe: string
    tongGia: number
}

export function formatCauHinh(cauHinh: CauHinhLichHenDTO | null | undefined) {
    if (!cauHinh) return ''
    return `${cauHinh.tenCauHinh} · Mã ${cauHinh.maChiaSe} · ${cauHinh.tongGia.toLocaleString('vi-VN')} ₫`
}

export interface AppointmentDTO {
    maLichHen: number
    maYeuCau: string
    tieuDe: string
    ngayHen: string
    gioBatDau: string
    gioKetThuc: string
    trangThai: AppointmentStatus
    tenShowroom: string
    tenDealer: string
    loaiLichHen: string | null
    moTaNgan: string | null
    tenXe: string | null
}

export interface Appointment {
    id: number
    code: string
    title: string
    typeLabel: string
    carName: string
    status: AppointmentStatus
    tab: AppointmentTab
    dayLabel: string
    dateLabel: string
    timeLabel: string
    venue: string
    startsAt: string
}

const TAB_BY_STATUS: Record<AppointmentStatus, AppointmentTab> = {
    DA_XAC_NHAN: 'UPCOMING',
    CHO_XAC_NHAN: 'UPCOMING',
    HOAN_TAT: 'COMPLETED',
    HOAN_THANH: 'COMPLETED',
    DA_HUY: 'CANCELLED',
    HUY: 'CANCELLED',
    TU_CHOI: 'CANCELLED',
    QUA_HAN: 'CANCELLED',
}

/**
 * Backend chưa có bước chuyển lịch sang HOAN_THANH, nên lịch đã qua giờ hẹn được xếp theo thời gian:
 * đã xác nhận -> hoàn tất, còn chờ xác nhận -> quá hạn. Nhờ vậy tab "Sắp tới" chỉ còn lịch chưa diễn ra.
 */
function trangThaiHienThi(status: AppointmentStatus, startsAt: string, now: Date): AppointmentStatus {
    if (new Date(startsAt).getTime() > now.getTime()) return status
    if (status === 'DA_XAC_NHAN') return 'HOAN_THANH'
    if (status === 'CHO_XAC_NHAN') return 'QUA_HAN'
    return status
}

export function adaptAppointment(dto: AppointmentDTO, now: Date): Appointment {
    const dateStr = dto.ngayHen ? dto.ngayHen.slice(0, 10) : '2026-11-24'
    const [year = '2026', month = '11', day = '24'] = dateStr.split('-')
    const startsAt = `${dateStr}T${dto.gioBatDau}`
    const status = trangThaiHienThi(dto.trangThai, startsAt, now)

    return {
        id: dto.maLichHen,
        code: dto.maYeuCau,
        title: dto.moTaNgan || formatTieuDe(dto.tieuDe),
        typeLabel: formatLoaiLichHen(dto.loaiLichHen),
        carName: dto.tenXe ?? '',
        status,
        tab: TAB_BY_STATUS[status] || 'UPCOMING',
        dayLabel: `${day} tháng ${Number(month)}`,
        dateLabel: `${day}/${month}/${year}`,
        timeLabel: `${dto.gioBatDau} – ${dto.gioKetThuc}`,
        venue: `${dto.tenShowroom || 'Lamborghini Showroom'} / ${dto.tenDealer || 'Dealer'}`,
        startsAt,
    }
}
