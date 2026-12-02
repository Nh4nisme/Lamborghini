export type CustomerTabKey = 'customer' | 'dealer' | 'activity'

/**
 * UC030: Customer response từ backend (SUPER_ADMIN)
 */
export interface CustomerResponse {
    maKhachHang: number
    maTaiKhoan: number
    hoTen: string
    email: string
    sdt: string | null
    maQuocGia: string | null
    trangThai: 'HOAT_DONG' | 'BI_KHOA'
    ngayTao: string
}

/**
 * Showroom customer response từ backend (ADMIN_QUAN_LY_SHOWROOM)
 */
export interface ShowroomCustomerResponse {
    maKH: string
    hoTen: string
    trangThai: string
    email: string
    tenDealer: string | null
}

/**
 * Dealer list response từ backend
 */
export interface DealerListResponse {
    maNV: string
    hoTen: string
    tenShowroom: string
    lichHenPhuTrach: number
    trangThai: string
}

/**
 * UC030: Page response từ Spring Data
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
 * Customer interface (dùng trong UI)
 */
export interface Customer {
    id: string
    code: string
    name: string
    email: string
    phone: string
    country: string
    status: 'active' | 'inactive'
    createdAt: string
}

export interface CustomerFilters {
    query: string
    tab: CustomerTabKey
    page: number
}

export interface PaginationInfo {
    page: number
    pageCount: number
    from: number
    to: number
    total: number
}
