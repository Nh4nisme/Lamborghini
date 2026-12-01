import type { AppointmentStatus } from '../../user/appointment/types'

export interface DealerPhuTrach {
    maNV: number
    maTaiKhoan: number
    hoTen: string
    email: string
    sdt: string
}

export type TrangThaiDieuChuyen = 'CHO_XU_LY' | 'DA_DIEU_CHUYEN' | 'TU_CHOI'

export interface LichSuDieuChuyen {
    maYeuCauDieuChuyen: number
    noiDungDieuChuyen: string
    trangThai: TrangThaiDieuChuyen
    dealerCu: string
    dealerMoi: string | null
    adminXuLy: string | null
    lyDoAdmin: string | null
    ngayDieuChuyen: string | null
}

/** Theo AdminAppointmentListItem từ GET /api/admin/appointments (UC035), đã sắp theo mã tăng dần */
export interface AdminAppointmentListItem {
    maLichHen: number
    maYeuCau: string
    loaiLichHen: string
    trangThai: AppointmentStatus
    thoiGianHen: string
    ngayTao: string
    hoTenLienHe: string
    tenXe: string
    maShowroom: number
    tenShowroom: string
    maNV: number | null
    tenDealer: string | null
}

/** Theo AdminAppointmentDetailResponse từ GET /api/admin/appointments/{id} (UC036) */
export interface AdminAppointmentDetail {
    maLichHen: number
    maYeuCau: string
    loaiLichHen: string
    trangThai: AppointmentStatus
    ngayTao: string
    thoiGianHen: string
    hoTenLienHe: string
    sdtLienHe: string
    emailLienHe: string
    maXe: number
    tenXe: string
    maShowroom: number
    tenShowroom: string
    ghiChu: string | null
    lyDoTuChoi: string | null
    dealerHienTai: DealerPhuTrach | null
    lichSuDieuChuyen: LichSuDieuChuyen[]
}

/** Body của PUT /api/admin/appointments/{id}/transfer (UC037) */
export interface TransferRequest {
    maNvMoi: number
    lyDo: string
}

export const LOAI_LICH_HEN: Record<string, string> = {
    LAI_THU: 'Lái thử',
    TU_VAN: 'Tư vấn',
    TU_VAN_TRAI_NGHIEM: 'Tư vấn & trải nghiệm',
}

// Backend chỉ cho điều chuyển khi yêu cầu chưa hoàn tất.
export const canTransfer = (status: AppointmentStatus) => status === 'CHO_XAC_NHAN' || status === 'DA_XAC_NHAN'

// Backend trả ISO không có múi giờ ("2026-11-14T11:00:00"), cắt chuỗi như các trang dealer để không lệch ngày.
export const formatDate = (iso: string) => iso.slice(0, 10).split('-').reverse().join('/')
export const formatDateTime = (iso: string) => `${formatDate(iso)} · ${iso.slice(11, 16)}`
