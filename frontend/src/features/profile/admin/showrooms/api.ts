import { authHttp } from '../../../../api/http'
import type { ShowroomResponse } from './types'

export const adminShowroomApi = {
  getAllShowrooms: () => authHttp<ShowroomResponse[]>('/admin/showrooms', { method: 'GET' }),
}
