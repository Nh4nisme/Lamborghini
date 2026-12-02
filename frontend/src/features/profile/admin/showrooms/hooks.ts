import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminShowroomApi } from './api'
import type { CapNhatShowroomRequest } from './types'
import { useAuth } from '../../../../contexts/AuthContext'

export function useAdminShowrooms() {
  const { user } = useAuth()
  const isSuperAdmin = user?.vaiTro === 'SUPER_ADMIN'
  const isShowroomAdmin = user?.vaiTro === 'ADMIN_QUAN_LY_SHOWROOM'

  return useQuery({
    queryKey: ['admin-showrooms', isSuperAdmin ? 'all' : 'managed'],
    queryFn: async () => {
      if (isSuperAdmin) {
        return adminShowroomApi.getAllShowrooms()
      } else if (isShowroomAdmin) {
        return adminShowroomApi.getShowroomsByAdmin()
      }
      return []
    },
    enabled: !!user && (isSuperAdmin || isShowroomAdmin),
  })
}

export function useAdminShowroomDetail(maShowroom: number | null) {
  return useQuery({
    queryKey: ['admin-showroom-detail', maShowroom],
    queryFn: () => adminShowroomApi.getShowroomDetail(maShowroom!),
    enabled: !!maShowroom,
  })
}

export function useCapNhatShowroom() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ maShowroom, request }: { maShowroom: number; request: CapNhatShowroomRequest }) =>
      adminShowroomApi.capNhatShowroom(maShowroom, request),
    onSuccess: (_data, variables) => {
      // Invalidate list và detail để refresh dữ liệu
      queryClient.invalidateQueries({ queryKey: ['admin-showrooms'] })
      queryClient.invalidateQueries({ queryKey: ['admin-showroom-detail', variables.maShowroom] })
    },
  })
}