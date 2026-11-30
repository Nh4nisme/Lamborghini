import { http } from '../../../../api/http'
import type { AdminModel } from './types'

function getAuthHeaders(): HeadersInit {
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null
    return token ? { Authorization: `Bearer ${token}` } : {}
}

export const adminModelsApi = {
    /**
     * Lấy tất cả xe trong hệ thống (admin)
     * GET /api/admin/cars
     */
    getAllModels: (): Promise<AdminModel[]> => {
        return http<AdminModel[]>('/admin/cars', {
            headers: getAuthHeaders(),
        })
    },

    /**
     * Lấy xe theo trạng thái
     * GET /api/admin/cars/hienThi hoặc /api/admin/cars/banNhap
     */
    getModelsByStatus: (status: 'visible' | 'draft'): Promise<AdminModel[]> => {
        const endpoint = status === 'visible' ? '/admin/cars/hienThi' : '/admin/cars/banNhap'
        return http<AdminModel[]>(endpoint, {
            headers: getAuthHeaders(),
        })
    },

    /**
     * Tìm kiếm xe
     * GET /api/admin/cars/searchDanhMucXe
     */
    searchModels: (keyword: string): Promise<AdminModel[]> => {
        return http<AdminModel[]>(`/admin/cars/searchDanhMucXe?keyword=${encodeURIComponent(keyword)}`, {
            headers: getAuthHeaders(),
        })
    },

    /**
     * Xóa xe
     * DELETE /api/admin/car/{maXe}
     */
    deleteModel: (maXe: string): Promise<void> => {
        return http<void>(`/admin/car/${maXe}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
        })
    },

    /**
     * Thêm xe mới
     * POST /api/admin/car
     */
    createModel: (data: Omit<AdminModel, 'maXe'>): Promise<AdminModel> => {
        return http<AdminModel>('/admin/car', {
            method: 'POST',
            body: JSON.stringify(data),
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders(),
            },
        })
    },

    /**
     * Cập nhật xe (full update)
     * PUT /api/admin/car/{maXe}
     */
    updateModel: (maXe: string, data: Partial<AdminModel>): Promise<AdminModel> => {
        return http<AdminModel>(`/admin/car/${maXe}`, {
            method: 'PUT',
            body: JSON.stringify(data),
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders(),
            },
        })
    },

    /**
     * Cập nhật xe một phần (partial update)
     * PATCH /api/admin/car/{maXe}
     */
    patchModel: (maXe: string, data: Partial<AdminModel>): Promise<AdminModel> => {
        return http<AdminModel>(`/admin/car/${maXe}`, {
            method: 'PATCH',
            body: JSON.stringify(data),
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders(),
            },
        })
    },
}
