import type { CauHinhLichHenDTO } from '../../user/appointment/types'

export type AppointmentTabKey = 'all' | 'unassigned' | 'pending'

/**
 * UC035: Appointment response từ backend
 */
export interface AppointmentResponse {
    maLichHen: number
    maYeuCau: string
    loaiLichHen: 'LAI_THU' | 'TU_VAN' | 'TU_VAN_TRAI_NGHIEM' | null
    trangThai: 'HOAN_THANH' | 'DA_XAC_NHAN' | 'CHO_XAC_NHAN' | 'TU_CHOI' | 'HUY' | null
    ngayTao: string
    thoiGianHen: string
    hoTenLienHe: string
    emailLienHe: string
    tenXe: string
    tenShowroom: string
    tenDealer: string
    moTaNgan: string | null
}

/**
 * UC036: Appointment detail response từ backend
 */
export interface AppointmentDetailResponse {
    maLichHen: number
    maYeuCau: string
    loaiLichHen: string | null
    trangThai: string | null
    ngayTao: string
    thoiGianHen: string
    hoTenLienHe: string
    sdtLienHe: string | null
    emailLienHe: string | null
    maXe: number
    tenXe: string
    maShowroom: number
    tenShowroom: string
    ghiChu: string | null
    lyDoTuChoi: string | null
    dealerHienTai: DealerResponse | null
    lichSuDieuChuyen: TransferHistoryItem[]
    moTaNgan: string | null
    cauHinh: CauHinhLichHenDTO | null
}

export interface DealerResponse {
    maNV: number
    maTaiKhoan: number
    hoTen: string
    email: string
    sdt: string | null
}

// Khớp LichSuDieuChuyenResponse của backend
export interface TransferHistoryItem {
    maYeuCauDieuChuyen: number
    noiDungDieuChuyen: string | null
    trangThai: string
    dealerCu: string
    dealerMoi: string | null
    adminXuLy: string | null
    lyDoAdmin: string | null
    ngayDieuChuyen: string | null
}

/**
 * UC037: Transfer request
 */
export interface TransferRequest {
    maNvMoi: number
    lyDo: string
}

/**
 * UC035: Page response từ Spring Data
 */
export interface PageResponse<T> {
    content: T[]
    pageable: {
        pageNumber: number
        pageSize: number
        sort: {
            empty: boolean
            sorted: boolean
            unsorted: boolean
        }
        offset: number
        paged: boolean
        unpaged: boolean
    }
    last: boolean
    totalPages: number
    totalElements: number
    size: number
    number: number
    sort: {
        empty: boolean
        sorted: boolean
        unsorted: boolean
    }
    first: boolean
    numberOfElements: number
    empty: boolean
}

/**
 * Appointment interface (dùng trong UI)
 */
export interface Appointment {
    id: string
    code: string
    subject: string
    customer: string
    dealer: string
    status: 'pending' | 'unassigned' | 'confirmed' | 'rejected' | 'completed'
    statusLabel: string
    showroom: string
    model: string
    appointmentDate: string
    createdDate: string
}

export interface AppointmentFilters {
    query: string
    tab: AppointmentTabKey
    showroom: string
    page: number
}

export interface PaginationInfo {
    page: number
    pageCount: number
    from: number
    to: number
    total: number
}
