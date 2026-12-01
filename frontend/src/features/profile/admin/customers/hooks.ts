import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminCustomersApi } from './api'
import type { Customer } from './types'

/**
 * Hook lấy tất cả customers
 */
export const useAdminCustomers = () =>
    useQuery({
        queryKey: ['admin', 'customers'],
        queryFn: adminCustomersApi.getAllCustomers,
    })

/**
 * Hook lấy customer theo ID
 */
export const useAdminCustomerById = (id: string) =>
    useQuery({
        queryKey: ['admin', 'customers', id],
        queryFn: () => adminCustomersApi.getCustomerById(id),
        enabled: !!id,
    })

/**
 * Hook tìm kiếm customers
 */
export const useSearchAdminCustomers = (keyword: string) =>
    useQuery({
        queryKey: ['admin', 'customers', 'search', keyword],
        queryFn: () => adminCustomersApi.searchCustomers(keyword),
        enabled: keyword.length > 0,
    })

/**
 * Hook xóa customer
 */
export const useDeleteAdminCustomer = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: string) => adminCustomersApi.deleteCustomer(id),
        onSuccess: () => {
            // Invalidate tất cả queries liên quan đến admin customers
            queryClient.invalidateQueries({ queryKey: ['admin', 'customers'] })
        },
    })
}

/**
 * Hook thêm customer mới
 */
export const useCreateAdminCustomer = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (data: Omit<Customer, 'id'>) => adminCustomersApi.createCustomer(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'customers'] })
        },
    })
}

/**
 * Hook cập nhật customer
 */
export const useUpdateAdminCustomer = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<Customer> }) =>
            adminCustomersApi.updateCustomer(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'customers'] })
        },
    })
}
