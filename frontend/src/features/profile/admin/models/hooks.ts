import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminModelsApi } from './api'
import type { AdminModel, CapNhatXePayload } from './types'

/**
 * Hook lấy tất cả dòng xe
 */
export const useAdminModels = () =>
    useQuery({
        queryKey: ['admin', 'models'],
        queryFn: adminModelsApi.getAllModels,
    })

/**
 * Hook lấy dòng xe theo trạng thái
 */
export const useAdminModelsByStatus = (status: 'visible' | 'draft') =>
    useQuery({
        queryKey: ['admin', 'models', status],
        queryFn: () => adminModelsApi.getModelsByStatus(status),
    })

/**
 * Hook tìm kiếm dòng xe
 */
export const useSearchAdminModels = (keyword: string) =>
    useQuery({
        queryKey: ['admin', 'models', 'search', keyword],
        queryFn: () => adminModelsApi.searchModels(keyword),
        enabled: keyword.length > 0,
    })

/**
 * Hook xóa dòng xe
 */
export const useDeleteAdminModel = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (maXe: number) => adminModelsApi.deleteModel(maXe),
        onSuccess: () => {
            // Invalidate tất cả queries liên quan đến admin models
            queryClient.invalidateQueries({ queryKey: ['admin', 'models'] })
        },
    })
}

/**
 * Hook xem chi tiết xe (UC026)
 */
export const useAdminModelDetail = (maXe: number) =>
    useQuery({
        queryKey: ['admin', 'models', 'detail', maXe],
        queryFn: () => adminModelsApi.getModelDetail(maXe),
        enabled: Number.isInteger(maXe) && maXe > 0,
        retry: false,
    })

/**
 * Hook thêm dòng xe mới
 */
export const useCreateAdminModel = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (data: Omit<AdminModel, 'maXe'>) => adminModelsApi.createModel(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'models'] })
        },
    })
}

/**
 * Hook cập nhật dòng xe (full update)
 */
export const useUpdateAdminModel = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ maXe, data }: { maXe: string; data: Partial<AdminModel> }) =>
            adminModelsApi.updateModel(maXe, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'models'] })
        },
    })
}

/**
 * Hook sửa thông tin xe một phần (UC027, PATCH /api/admin/cars/{maXe})
 */
export const usePatchAdminModel = (maXe: number) => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (data: CapNhatXePayload) => adminModelsApi.patchModel(maXe, data),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'models'] }),
    })
}
