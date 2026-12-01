import { http } from '../../../../api/http'
import { adminHttp } from '../adminHttp'
import type { AdminModel, AdminModelDetail } from './types'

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
     * Xem chi tiết xe (UC026)
     * GET /api/admin/cars/{maXe}
     */
    getModelDetail: (maXe: number): Promise<AdminModelDetail> => adminHttp<AdminModelDetail>(`/admin/cars/${maXe}`),

    /**
     * Xóa xe (UC028), backend trả 409 nếu xe đang có lịch hẹn hoặc bản cấu hình
     * DELETE /api/admin/cars/{maXe}
     */
    deleteModel: (maXe: number): Promise<void> => adminHttp<void>(`/admin/cars/${maXe}`, { method: 'DELETE' }),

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
