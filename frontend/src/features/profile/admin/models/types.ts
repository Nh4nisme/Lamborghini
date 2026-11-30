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
