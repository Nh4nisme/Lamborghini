export async function http<T>(url: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`/api${url}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options?.headers,
        },
    })

    if (!res.ok) {
        throw new Error(`Lỗi HTTP ${res.status}`)
    }

    return res.json()
}

// Gọi API cần đăng nhập: gửi kèm token, backend tự lấy người dùng từ token; giữ message lỗi của backend
export async function authHttp<T>(url: string, options?: RequestInit): Promise<T> {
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
        throw new Error(body?.message || `Lỗi HTTP ${res.status}`)
    }

    return res.json()
}

// 401 từ tầng bảo mật (token thiếu/hết hạn) luôn có "status" trong body; 401 nghiệp vụ (sai mật khẩu hiện tại...) chỉ có "message".
// Phiên hết hạn thì xóa token cũ và phát sự kiện để mở modal đăng nhập ngay tại chỗ.
export function handleExpiredSession(status: number, body: { status?: number } | null) {
    if (status !== 401 || body?.status !== 401 || !localStorage.getItem('accessToken')) return
    localStorage.removeItem('accessToken')
    localStorage.removeItem('user')
    window.dispatchEvent(new CustomEvent('auth:expired'))
}
