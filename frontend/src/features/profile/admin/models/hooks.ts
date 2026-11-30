import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminModelsApi } from './api'
import type { AdminModel } from './types'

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
        mutationFn: (maDongXe: string) => adminModelsApi.deleteModel(maDongXe),
        onSuccess: () => {
            // Invalidate tất cả queries liên quan đến admin models
            queryClient.invalidateQueries({ queryKey: ['admin', 'models'] })
        },
    })
}

/**
 * Hook thêm dòng xe mới
 */
export const useCreateAdminModel = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (data: Omit<AdminModel, 'id'>) => adminModelsApi.createModel(data),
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
        mutationFn: ({ maDongXe, data }: { maDongXe: string; data: Partial<AdminModel> }) =>
            adminModelsApi.updateModel(maDongXe, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'models'] })
        },
    })
}

/**
 * Hook cập nhật xe một phần (partial update)
 * Chỉ update các field được cung cấp
 */
export const usePatchAdminModel = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ maXe, data }: { maXe: string; data: Partial<AdminModel> }) =>
            adminModelsApi.patchModel(maXe, data),
        onSuccess: (updatedModel) => {
            // Optimistic update: Cập nhật cache ngay lập tức
            queryClient.setQueryData(['admin', 'models'], (oldData: AdminModel[] | undefined) => {
                if (!oldData) return oldData
                return oldData.map((model) => (model.id === updatedModel.id ? updatedModel : model))
            })

            // Invalidate để refetch (backup)
            queryClient.invalidateQueries({ queryKey: ['admin', 'models'] })
        },
    })
}

/**
 * Hook toggle trạng thái xe
 * Shorthand cho use case phổ biến nhất
 */
export const useToggleModelStatus = () => {
    const patchMutation = usePatchAdminModel()

    return {
        toggleStatus: (maXe: string, currentStatus: 'visible' | 'draft') => {
            const newStatus = currentStatus === 'visible' ? 'draft' : 'visible'
            return patchMutation.mutate({
                maXe,
                data: { status: newStatus },
            })
        },
        isLoading: patchMutation.isPending,
        error: patchMutation.error,
    }
}
