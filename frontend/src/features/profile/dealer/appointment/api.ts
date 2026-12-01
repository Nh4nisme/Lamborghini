import { authHttp } from '../../../../api/http'
import type { DealerAppointmentDTO } from './types'

export const dealerApi = {
    getDealerAppointments: () => authHttp<DealerAppointmentDTO[]>('/dealer/appointments'),
}
