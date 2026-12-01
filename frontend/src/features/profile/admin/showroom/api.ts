import { authHttp } from '../../../../api/http.ts'
import type { ShowroomResponse } from './types.ts'

export const adminShowroomApi = {
  getAllShowrooms: () => authHttp<ShowroomResponse[]>('/admin/showrooms', { method: 'GET' }),
}
