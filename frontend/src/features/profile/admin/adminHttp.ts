import { handleExpiredSession } from '../../../api/http'

// Giống http() nhưng gửi kèm Bearer token và giữ lại message lỗi của backend để hiện cho admin.
// shortcut: backend chưa trả message cho ResponseStatusException, nên đang dùng câu theo mã lỗi; bỏ FALLBACK khi backend bật include-message.
const FALLBACK: Record<number, string> = {
    400: 'Dữ liệu không hợp lệ, vui lòng kiểm tra lại.',
    401: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.',
    403: 'Bạn không có quyền thực hiện chức năng này.',
    404: 'Không tìm thấy dữ liệu yêu cầu.',
    409: 'Thao tác bị chặn vì dữ liệu đang được sử dụng.',
}

export class AdminApiError extends Error {
    status: number

    constructor(status: number, message: string) {
        super(message)
        this.status = status
    }
}

export async function adminHttp<T>(url: string, options?: RequestInit): Promise<T> {
    const token = localStorage.getItem('accessToken')
    const res = await fetch(`/api${url}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options?.headers,
        },
    })

    if (!res.ok) {
        const body = await res.json().catch(() => null)
        handleExpiredSession(res.status, body)
        throw new AdminApiError(res.status, body?.message || FALLBACK[res.status] || `Lỗi HTTP ${res.status}`)
    }

    return res.json()
}
