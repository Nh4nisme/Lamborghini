import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminShowroomApi } from './api'
import type { CapNhatShowroomRequest } from './types'

export function useAdminShowrooms() {
  return useQuery({
    queryKey: ['admin-showrooms'],
    queryFn: adminShowroomApi.getAllShowrooms,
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