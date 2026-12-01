import type { AppointmentStatus, CauHinhLichHenDTO } from '../../user/appointment/types'

export interface DealerAppointmentDetailDTO {
    maLichHen: number
    maYeuCau: string
    trangThai: AppointmentStatus
    ngayTiepNhan: string
    tenKhachHang: string
    soDienThoai: string
    email: string
    tieuDe: string
    ngayHen: string
    khungGio: string
    showroom: string
    cauHinh: string
    loiNhanKhachHang: string
    ghiChuNoiBo: string
    tenDealer: string
    maDealer: number | null
    loaiLichHen: string | null
    moTaNgan: string | null
    tenXe: string | null
    lyDoTuChoi: string | null
    cauHinhDinhKem: CauHinhLichHenDTO | null
}

// Mã Dealer theo mã nhân viên, cùng định dạng với trang admin (DL-007)
export const formatMaDealer = (maNV: number | null | undefined) => (maNV == null ? '' : `DL-${String(maNV).padStart(3, '0')}`)

export function formatDetailSchedule(dto: DealerAppointmentDetailDTO) {
    const dateStr = dto.ngayHen ? dto.ngayHen.slice(0, 10) : '2026-11-24'
    const [year = '2026', month = '11', day = '24'] = dateStr.split('-')
    return `${day}/${month}/${year} · ${dto.khungGio}`
}

export function formatReceivedDate(dto: DealerAppointmentDetailDTO) {
    const dateStr = dto.ngayTiepNhan ? dto.ngayTiepNhan.slice(0, 10) : '2026-11-24'
    const [year = '2026', month = '11', day = '24'] = dateStr.split('-')
    return `${day}.${month}.${year}`
}
