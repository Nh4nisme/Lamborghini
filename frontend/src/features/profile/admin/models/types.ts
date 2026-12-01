export type ModelStatus = 'visible' | 'draft'

export type TabKey = 'all' | 'visible' | 'draft'

/**
 * AdminModel theo DanhMucXeResponse từ backend
 */
export interface AdminModel {
    mauXe: string        // Tên mẫu xe (VD: "REVUELTO")
    maXe: string         // Mã xe (VD: "MD-001")
    dongCo: string       // Loại động cơ (VD: "V12 HPEV")
    tocDoToiDa: number   // Tốc độ tối đa (VD: 350)
    trangThai: string    // Trạng thái: "HIEN_THI" hoặc "BAN_NHAP"
}

export interface AdminModelFilters {
    query: string
    tab: TabKey
    page: number
}

export interface PaginationInfo {
    page: number
    pageCount: number
    from: number
    to: number
    total: number
}

export interface AdminPhuTung {
    maPhuTung: number
    tenPhuTung: string
    moTa: string | null
}

/** Theo XeChiTietResponse từ GET /api/admin/cars/{maXe} (UC026) */
export interface AdminModelDetail {
    maXe: number
    maHienThi: string
    tenPhienBan: string
    giaKhoiDiem: number
    dongCo: string
    congSuat: number
    tocDoToiDa: number
    giaToc: number | null
    tocDoDongCo: number | null
    phanKhoi: number | null
    hinhAnh: string
    moTa: string | null
    trangThai: string
    maDongXe: number | null
    tenDongXe: string | null
    danhSachPhuTung: AdminPhuTung[]
}

/** Body của PATCH /api/admin/cars/{maXe} (UC027): chỉ gửi trường cần đổi; null/thiếu = giữ nguyên */
export interface CapNhatXePayload {
    tenPhienBan?: string
    giaKhoiDiem?: number
    dongCo?: string
    congSuat?: number
    tocDoToiDa?: number
    hinhAnh?: string
    moTa?: string
    trangThai?: string
    giaToc?: number
    tocDoDongCo?: number
    phanKhoi?: number
}

// Danh sách trả mã hiển thị "MD-001" (backend format MD-%03d từ maXe); API chi tiết và xóa cần maXe dạng số.
export const maXeSo = (code: string) => Number(code.replace(/\D/g, ''))
