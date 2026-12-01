export interface KhachHangLichHenResponse {
    hoTenLienHe: string
    emailLienHe: string
    sdtLienHe: string
    tenXe: string | null
    thoiGianHen: string
}

export interface DealerCustomerDTO {
    /** null khi khách đặt lịch lúc chưa có tài khoản */
    maKhachHang: number | null
    maHoSo: string
    hoTen: string
    email: string
    soDienThoai: string
    dongXeQuanTam: string
    lanGanNhat: string
}

export function formatCustomerDate(dto: DealerCustomerDTO) {
    const dateStr = dto.lanGanNhat ? dto.lanGanNhat.slice(0, 10) : '2026-11-24'
    const [year = '2026', month = '11', day = '24'] = dateStr.split('-')
    return `${day}/${month}/${year}`
}
