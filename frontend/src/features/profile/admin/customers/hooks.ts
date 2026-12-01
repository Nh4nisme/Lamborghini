import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminCustomersApi } from './api'
import { useAuth } from '../../../../contexts/AuthContext'

/**
 * UC030: Hook lấy danh sách customers
 * Tự động detect role:
 * - SUPER_ADMIN: Gọi /api/admin/customers với pagination
 * - ADMIN_QUAN_LY_SHOWROOM: Gọi /api/admin/customers/qlshowroom (List, no pagination)
 */
export const useAdminCustomers = (page = 0, size = 10) => {
    const { user } = useAuth()
    const isSuperAdmin = user?.vaiTro === 'SUPER_ADMIN'
    
    return useQuery({
        queryKey: ['admin', 'customers', isSuperAdmin ? 'all' : 'showroom', page, size],
        queryFn: async () => {
            if (isSuperAdmin) {
                // SUPER_ADMIN: API có pagination
                return adminCustomersApi.getAllCustomers(page, size)
            } else {
                // ADMIN_QUAN_LY_SHOWROOM: API trả List, convert thành Page format
                const customers = await adminCustomersApi.getShowroomCustomers()
                return {
                    content: customers,
                    totalElements: customers.length,
                    totalPages: Math.ceil(customers.length / size),
                    size: size,
                    number: page,
                    first: page === 0,
                    last: page >= Math.ceil(customers.length / size) - 1,
                    numberOfElements: customers.length,
                    empty: customers.length === 0,
                }
            }
        },
        enabled: !!user,
    })
}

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
