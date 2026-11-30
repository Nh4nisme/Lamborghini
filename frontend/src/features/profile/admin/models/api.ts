import { http } from '../../../../api/http'
import type { AdminModel } from './types'

function getAuthHeaders(): HeadersInit {
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null
    return token ? { Authorization: `Bearer ${token}` } : {}
}

export const adminModelsApi = {
    /**
     * Lấy tất cả dòng xe trong hệ thống (admin)
     */
    getAllModels: async (): Promise<AdminModel[]> => {
        const response = await http.get('/api/admin/dong-xe', {
            headers: getAuthHeaders(),
        })
        return response.json()
    },

    /**
     * Lấy dòng xe theo trạng thái
     */
    getModelsByStatus: async (status: 'visible' | 'draft'): Promise<AdminModel[]> => {
        const endpoint = status === 'visible' ? '/api/admin/dong-xe/hienThi' : '/api/admin/dong-xe/banNhap'
        const response = await http.get(endpoint, {
            headers: getAuthHeaders(),
        })
        return response.json()
    },

    /**
     * Tìm kiếm dòng xe
     */
    searchModels: async (keyword: string): Promise<AdminModel[]> => {
        const response = await http.get('/api/admin/dong-xe/search', {
            params: { keyword },
            headers: getAuthHeaders(),
        })
        return response.json()
    },

    /**
     * Xóa dòng xe
     */
    deleteModel: async (maDongXe: string): Promise<void> => {
        await http.delete(`/api/admin/dong-xe/${maDongXe}`, {
            headers: getAuthHeaders(),
        })
    },

    /**
     * Thêm dòng xe mới
     */
    createModel: async (data: Omit<AdminModel, 'id'>): Promise<AdminModel> => {
        const response = await http.post('/api/admin/dong-xe', {
            body: JSON.stringify(data),
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders(),
            },
        })
        return response.json()
    },

    /**
     * Cập nhật dòng xe (full update)
     */
    updateModel: async (maDongXe: string, data: Partial<AdminModel>): Promise<AdminModel> => {
        const response = await http.put(`/api/admin/dong-xe/${maDongXe}`, {
            body: JSON.stringify(data),
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders(),
            },
        })
        return response.json()
    },

    /**
     * Cập nhật xe một phần (partial update)
     * Chỉ gửi các field cần thay đổi
     */
    patchModel: async (maXe: string, data: Partial<AdminModel>): Promise<AdminModel> => {
        const response = await http.patch(`/api/admin/car/${maXe}`, {
            body: JSON.stringify(data),
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders(),
            },
        })
        return response.json()
    },
}
