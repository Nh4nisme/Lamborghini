export const NHOM_TUY_CHON = [
    { ma: 1, ten: 'Màu sơn ngoại thất' },
    { ma: 2, ten: 'Mâm xe' },
    { ma: 3, ten: 'Nội thất' },
    { ma: 4, ten: 'Phanh' },
    { ma: 5, ten: 'Gói tùy chọn' },
    { ma: 6, ten: 'Lốp xe' },
] as const

export type TrangThaiTuyChon = 'HIEN_THI' | 'AN'

/** Theo TuyChonAdminResponse từ GET /api/admin/options (UC029) */
export interface AdminOption {
    maTuyChon: number
    nhomTuyChon: number
    tenNhomTuyChon: string
    tenTuyChon: string
    thuocTinhPhu: string | null
    hinhAnh: string
    giaCongThem: number
    trangThai: TrangThaiTuyChon
    danhSachMaXe: number[]
    soCauHinhDangDung: number
}

/** Body của POST /api/admin/options và PUT /api/admin/options/{id} */
export interface OptionPayload {
    nhomTuyChon: number
    tenTuyChon: string
    thuocTinhPhu: string
    hinhAnh: string
    giaCongThem: number
    trangThai: TrangThaiTuyChon
    danhSachMaXe: number[]
}

/** daXoa = false: tùy chọn đã nằm trong cấu hình nên backend chỉ chuyển sang ẩn */
export interface DeleteResult {
    daXoa: boolean
    message: string
}
