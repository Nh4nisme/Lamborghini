import { http } from '../../api/http'

export type LoaiLichHen = 'TU_VAN' | 'LAI_THU' | 'TU_VAN_TRAI_NGHIEM'

export const LOAI_LICH_HEN_OPTIONS: { value: LoaiLichHen; label: string }[] = [
    { value: 'TU_VAN', label: 'Tư vấn' },
    { value: 'LAI_THU', label: 'Lái thử' },
    { value: 'TU_VAN_TRAI_NGHIEM', label: 'Tư vấn và lái thử' },
]

// Body của POST /api/appointment (AppointmentRequest ở backend)
export interface AppointmentPayload {
    loaiLichHen: LoaiLichHen
    hoTenLienHe: string
    sdtLienHe: string
    emailLienHe: string
    maShowroom: number
    maXe: number
    thoiGianHen: string // yyyy-MM-ddTHH:mm:ss
    ghiChu: string | null
    maCauHinh: number | null
}

export interface AppointmentResult {
    maLichHen: number
    maYeuCau: string
    trangThai: string
    thongBao: string
}

function authHeaders(): HeadersInit {
    const token = localStorage.getItem('accessToken')
    return token ? { Authorization: `Bearer ${token}` } : {}
}

export const contactApi = {
    // Gửi token (nếu có) để backend gắn lịch hẹn với khách hàng đang đăng nhập (ma_kh)
    createAppointment: (payload: AppointmentPayload) =>
        http<AppointmentResult>('/appointment', {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify(payload),
        }),
}
