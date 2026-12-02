import { authHttp } from '../../api/http'
import type { ThongBaoItem, ThongBaoSummary } from './types'

export const notificationApi = {
  getNotifications: () => authHttp<ThongBaoSummary>('/notifications'),
  markAsRead: (id: number) =>
    authHttp<ThongBaoItem>(`/notifications/${id}/read`, {
      method: 'PUT',
    }),
  markAllAsRead: () =>
    authHttp<{ message: string }>('/notifications/read-all', {
      method: 'PUT',
    }),
}
