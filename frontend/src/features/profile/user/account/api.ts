import { authHttp } from '../../../../api/http'
import type { CustomerProfileDTO } from './types'

interface TaiKhoanResponse {
    maTaiKhoan: number
    hoTen: string
    email: string
    sdt: string
    vaiTro: string
    trangThai: string
    ngayTao: string
}

// Đổi dữ liệu backend sang dạng form dùng; GET và PUT cùng qua đây để cache ['profile'] luôn một kiểu
function toCustomerProfile(response: TaiKhoanResponse, nhanThongTinTiepThi = false): CustomerProfileDTO {
    const [ho, ...tenParts] = (response.hoTen || '').split(' ')
    return {
        maKhachHang: response.maTaiKhoan,
        ho: ho || '',
        ten: tenParts.join(' ') || '',
        email: response.email,
        soDienThoai: response.sdt,
        nhanThongTinTiepThi,
    }
}

export const profileApi = {
    // Backend lấy tài khoản từ token, không nhận id từ client
    getProfile: async () => toCustomerProfile(await authHttp<TaiKhoanResponse>('/profile')),

    updateProfile: async (payload: CustomerProfileDTO) => {
        const response = await authHttp<TaiKhoanResponse>('/profile', {
            method: 'PUT',
            body: JSON.stringify({
                hoTen: `${payload.ho} ${payload.ten}`.trim(),
                sdt: payload.soDienThoai,
            }),
        })
        return toCustomerProfile(response, payload.nhanThongTinTiepThi)
    },
}
