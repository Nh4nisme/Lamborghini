import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminOptionsApi } from './api'
import type { OptionPayload } from './types'

const KEY = ['admin', 'options']

export const useAdminOptions = () => useQuery({ queryKey: KEY, queryFn: adminOptionsApi.getAll, retry: false })

// id có thì sửa, không có thì thêm mới
export const useSaveAdminOption = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, body }: { id?: number; body: OptionPayload }) =>
            id ? adminOptionsApi.update(id, body) : adminOptionsApi.create(body),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
    })
}

export const useDeleteAdminOption = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: number) => adminOptionsApi.remove(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
    })
}
