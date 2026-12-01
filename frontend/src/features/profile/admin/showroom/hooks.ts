import { useQuery } from '@tanstack/react-query'
import { adminShowroomApi } from './api.ts'

export function useAdminShowrooms() {
  return useQuery({
    queryKey: ['admin-showrooms'],
    queryFn: adminShowroomApi.getAllShowrooms,
  })
}
