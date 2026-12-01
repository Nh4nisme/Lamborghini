import { authHttp } from '../../../../api/http'
import type { DealerAppointmentDetailDTO } from './types'

export const dealerDetailApi = {
    getDealerAppointmentDetail: (id: string) =>
        authHttp<DealerAppointmentDetailDTO>(`/dealer/appointments/${id}`),
    confirmAppointment: (id: number | string) =>
        authHttp(`/appointment/dealer/${id}/confirm`, { method: 'PUT' }),
    rejectAppointment: (id: number | string, lyDoTuChoi: string) =>
        authHttp(`/appointment/dealer/${id}/reject`, {
            method: 'PUT',
            body: JSON.stringify({ lyDoTuChoi }),
        }),
}
