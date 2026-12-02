import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../../contexts/AuthContext'
import { notificationApi } from './api'
import type { ThongBaoSummary } from './types'

export const NOTIFICATIONS_QUERY_KEY = ['notifications'] as const

export function useNotifications() {
  const { isAuthenticated, user } = useAuth()

  return useQuery({
    queryKey: [...NOTIFICATIONS_QUERY_KEY, user?.maTK],
    queryFn: notificationApi.getNotifications,
    enabled: isAuthenticated && !!user?.maTK,
    refetchInterval: 15_000,
    refetchOnWindowFocus: true,
  })
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const key = [...NOTIFICATIONS_QUERY_KEY, user?.maTK]

  return useMutation({
    mutationFn: (id: number) => notificationApi.markAsRead(id),
    onSuccess: (updated) => {
      queryClient.setQueryData<ThongBaoSummary>(key, (old) => {
        if (!old) return old
        const danhSach = old.danhSach.map((item) =>
          item.maThongBao === updated.maThongBao ? { ...item, daDoc: true } : item,
        )
        const chuaDoc = danhSach.filter((item) => !item.daDoc).length
        return { danhSach, chuaDoc }
      })
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY })
    },
  })
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const key = [...NOTIFICATIONS_QUERY_KEY, user?.maTK]

  return useMutation({
    mutationFn: () => notificationApi.markAllAsRead(),
    onSuccess: () => {
      queryClient.setQueryData<ThongBaoSummary>(key, (old) => {
        if (!old) return old
        return {
          danhSach: old.danhSach.map((item) => ({ ...item, daDoc: true })),
          chuaDoc: 0,
        }
      })
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY })
    },
  })
}
