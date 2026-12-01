import { authHttp } from '../../../../api/http'

interface ChangePasswordRequest {
    matKhauHienTai: string
    matKhauMoi: string
    xacNhanMatKhauMoi: string
}

export const securityApi = {
    changePassword: (payload: ChangePasswordRequest) =>
        // API đổi mật khẩu nằm ở /api/auth/profile/password, lấy tài khoản từ token
        authHttp('/auth/profile/password', {
            method: 'PUT',
            body: JSON.stringify(payload),
        }),
}
