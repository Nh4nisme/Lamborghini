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
        throw new Error(body?.message || `Lỗi HTTP ${res.status}`)
    }

    return res.json()
}
