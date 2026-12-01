import { adminHttp } from '../adminHttp'
import type { AdminOption, DeleteResult, OptionPayload } from './types'

export const adminOptionsApi = {
    /** GET /api/admin/options */
    getAll: () => adminHttp<AdminOption[]>('/admin/options'),

    /** POST /api/admin/options, backend trả 409 nếu trùng (nhóm, tên) */
    create: (body: OptionPayload) => adminHttp<AdminOption>('/admin/options', { method: 'POST', body: JSON.stringify(body) }),

    /** PUT /api/admin/options/{id} */
    update: (id: number, body: OptionPayload) =>
        adminHttp<AdminOption>(`/admin/options/${id}`, { method: 'PUT', body: JSON.stringify(body) }),

    /** DELETE /api/admin/options/{id}: xóa hẳn, hoặc chuyển sang ẩn nếu đã nằm trong cấu hình */
    remove: (id: number) => adminHttp<DeleteResult>(`/admin/options/${id}`, { method: 'DELETE' }),
}
