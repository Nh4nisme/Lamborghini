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

export const profileApi = {
    getProfile: async () => {
        // Backend lấy tài khoản từ token, không nhận id từ client
        const response = await authHttp<TaiKhoanResponse>('/profile')
        const [ho, ...tenParts] = response.hoTen.split(' ')
        return {
            maKhachHang: response.maTaiKhoan,
            ho: ho || '',
            ten: tenParts.join(' ') || '',
            email: response.email,
            soDienThoai: response.sdt,
            nhanThongTinTiepThi: false,
        } as CustomerProfileDTO
    },

    updateProfile: (payload: CustomerProfileDTO) =>
        authHttp<TaiKhoanResponse>('/profile', {
            method: 'PUT',
            body: JSON.stringify({
                hoTen: `${payload.ho} ${payload.ten}`.trim(),
                sdt: payload.soDienThoai,
            }),
        }),
}
