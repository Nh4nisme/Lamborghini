import { authHttp } from '../../../../api/http'
import type { ShowroomResponse, ShowroomDetailResponse } from './types'
import type { CapNhatShowroomRequest } from './types'

export const adminShowroomApi = {
  getAllShowrooms: () => authHttp<ShowroomResponse[]>('/admin/showrooms', { method: 'GET' }),
  getShowroomsByAdmin: () => authHttp<ShowroomResponse[]>('/admin/showrooms/qlshowroom', { method: 'GET' }),
  getShowroomDetail: (maShowroom: number) => authHttp<ShowroomDetailResponse>(`/admin/showrooms/${maShowroom}`, { method: 'GET' }),
  capNhatShowroom: (maShowroom: number, request: CapNhatShowroomRequest) => 
    authHttp<ShowroomDetailResponse>(`/admin/showrooms/${maShowroom}`, { 
      method: 'PUT',
      body: JSON.stringify(request),
    }),
}
