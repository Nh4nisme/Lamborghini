import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminCustomersApi } from './api'

/**
 * UC030: Hook lấy danh sách customers có phân trang
 */
export const useAdminCustomers = (page = 0, size = 10) =>
    useQuery({
        queryKey: ['admin', 'customers', page, size],
        queryFn: () => adminCustomersApi.getAllCustomers(page, size),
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
 * UC030: Hook xóa customer
 */
export const useDeleteAdminCustomer = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (maKH: number) => adminCustomersApi.deleteCustomer(maKH),
        onSuccess: () => {
            // Invalidate tất cả queries liên quan đến admin customers
            queryClient.invalidateQueries({ queryKey: ['admin', 'customers'] })
        },
    })
}
