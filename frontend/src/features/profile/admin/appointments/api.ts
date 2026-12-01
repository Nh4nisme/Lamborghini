import { adminHttp } from '../adminHttp'
import type { AdminAppointmentDetail, AdminAppointmentListItem, TransferRequest } from './types'

export const adminAppointmentsApi = {
    /** UC035: GET /api/admin/appointments */
    getList: () => adminHttp<AdminAppointmentListItem[]>('/admin/appointments'),

    /** UC036: GET /api/admin/appointments/{id} */
    getDetail: (id: number) => adminHttp<AdminAppointmentDetail>(`/admin/appointments/${id}`),

    /** UC037: PUT /api/admin/appointments/{id}/transfer, trả về chi tiết sau khi điều chuyển */
    transfer: (id: number, body: TransferRequest) =>
        adminHttp<AdminAppointmentDetail>(`/admin/appointments/${id}/transfer`, {
            method: 'PUT',
            body: JSON.stringify(body),
        }),
}
