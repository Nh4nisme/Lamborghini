import { authHttp } from '../../../../api/http'
import { formatMaDealer } from '../appointmentDetail/types'
import type { ChangePasswordPayload, DealerProfileDTO } from './types'

interface DealerProfileResponse {
    maTaiKhoan: number
    maNV: number
    hoTen: string
    email: string
    sdt: string
    tenShowroom: string
    moTaNgan: string | null
}

interface TaiKhoanResponse {
    maTaiKhoan: number
    hoTen: string
    email: string
    sdt: string
    vaiTro: string
    trangThai: string
    ngayTao: string
}

export const dealerProfileApi = {
    // Hồ sơ của chính Dealer đang đăng nhập, showroom lấy từ bảng nhan_vien
    getDealerProfile: async () => {
        const response = await authHttp<DealerProfileResponse>('/dealer/profile')
        return {
            maDealer: formatMaDealer(response.maNV),
            hoTen: response.hoTen,
            email: response.email,
            soDienThoai: response.sdt,
            chucDanh: 'Dealer',
            showroom: response.tenShowroom,
            gioiThieuNgan: response.moTaNgan ?? '',
        } as DealerProfileDTO
    },

    updateDealerProfile: (payload: DealerProfileDTO) =>
        authHttp<TaiKhoanResponse>('/profile', {
            method: 'PUT',
            body: JSON.stringify({
                hoTen: payload.hoTen,
                sdt: payload.soDienThoai,
            }),
        }),

    changeDealerPassword: (payload: ChangePasswordPayload) =>
        authHttp('/auth/profile/password', {
            method: 'PUT',
            body: JSON.stringify({
                matKhauHienTai: payload.currentPassword,
                matKhauMoi: payload.newPassword,
                xacNhanMatKhauMoi: payload.newPassword,
            }),
        }),
}
