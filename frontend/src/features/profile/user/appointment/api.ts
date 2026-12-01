import { authHttp } from '../../../../api/http'
import type { AppointmentDTO, CauHinhLichHenDTO } from './types'

export interface AppointmentDetailDTO {
    maLichHen: number
    maYeuCau: string
    trangThai: string
    ngayTiepNhan: string | null
    tenKhachHang: string | null
    soDienThoai: string | null
    email: string | null
    tieuDe: string
    ngayHen: string
    khungGio: string
    showroom: string
    cauHinh: string | null
    loiNhanKhachHang: string | null
    ghiChuNoiBo: string | null
    tenDealer: string | null
    maDealer: number | null
    loaiLichHen: string | null
    moTaNgan: string | null
    tenXe: string | null
    lyDoTuChoi: string | null
    cauHinhDinhKem: CauHinhLichHenDTO | null
}

export const appointmentApi = {
    // Backend lấy khách hàng từ token nên không gửi email/id
    getMyAppointments: () => authHttp<AppointmentDTO[]>('/appointments/my'),
    getAppointmentDetail: (id: number) => authHttp<AppointmentDetailDTO>(`/appointments/${id}`),
    cancelAppointment: (id: number) =>
        authHttp(`/appointments/${id}/cancel`, {
            method: 'PUT',
        }),
    // UC012: đổi lịch, thoiGianHen dạng yyyy-MM-ddTHH:mm:ss
    rescheduleAppointment: ({ id, thoiGianHen }: { id: number; thoiGianHen: string }) =>
        authHttp<AppointmentDetailDTO>(`/appointments/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ thoiGianHen }),
        }),
}
