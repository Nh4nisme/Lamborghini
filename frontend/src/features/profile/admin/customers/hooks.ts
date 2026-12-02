import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminCustomersApi } from './api'
import { useAuth } from '../../../../contexts/AuthContext'
import type {Customer} from "./types.ts";

/**
 * UC030: Hook lấy danh sách customers
 * Tự động detect role:
 * - SUPER_ADMIN: Gọi /api/admin/customers với pagination
 * - ADMIN_QUAN_LY_SHOWROOM: Gọi /api/admin/customers/qlshowroom (List, no pagination)
 */
export const useAdminCustomers = (page = 0, size = 10) => {
    const { user } = useAuth()
    const isSuperAdmin = user?.vaiTro === 'SUPER_ADMIN'
    const isShowroomAdmin = user?.vaiTro === 'ADMIN_QUAN_LY_SHOWROOM'

    return useQuery({
        queryKey: ['admin', 'customers', isSuperAdmin ? 'all' : 'showroom', page, size],
        queryFn: async () => {
            if (isSuperAdmin) {
                // SUPER_ADMIN: API có pagination
                return adminCustomersApi.getAllCustomers(page, size)
            } else if (isShowroomAdmin) {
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
        enabled: !!user && (isSuperAdmin || isShowroomAdmin), // Chỉ chạy khi user đã load và là SUPER_ADMIN hoặc ADMIN_QUAN_LY_SHOWROOM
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
 * UC030: Hook cập nhật thông tin customer
 */
export const useUpdateAdminCustomer = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ maKH, data }: { maKH: number; data: { hoTen: string; email: string; sdt: string; maQuocGia: string } }) =>
            adminCustomersApi.updateCustomer(maKH, data),
        onSuccess: (_, variables) => {
            // Invalidate queries để refresh data
            queryClient.invalidateQueries({ queryKey: ['admin', 'customers'] })
            queryClient.invalidateQueries({ queryKey: ['admin', 'customers', variables.maKH] })
        },
    })
}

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

export const useAdminDealer = (page = 0, size = 10) => {
    const { user } = useAuth()
    const isSuperAdmin = user?.vaiTro === 'SUPER_ADMIN'
    const isShowroomAdmin = user?.vaiTro === 'ADMIN_QUAN_LY_SHOWROOM'

    return useQuery({
        queryKey: ['admin', 'dealers', isSuperAdmin ? 'all' : 'showroom', page, size],
        queryFn: async () => {
            let dealers: Customer[] = []
            
            if (isSuperAdmin) {
                dealers = await adminCustomersApi.getAllDealers()
            } else if (isShowroomAdmin) {
                dealers = await adminCustomersApi.getShowroomDealers()
            }
            
            // Convert List response thành Page format
            return {
                content: dealers,
                totalElements: dealers.length,
                totalPages: Math.ceil(dealers.length / size),
                size: size,
                number: page,
                first: page === 0,
                last: page >= Math.ceil(dealers.length / size) - 1,
                numberOfElements: dealers.length,
                empty: dealers.length === 0,
            }
        },
        enabled: !!user && (isSuperAdmin || isShowroomAdmin),
    })
}

export const useAdminDealerById = (id: string) => {
    const { user } = useAuth()
    const isSuperAdmin = user?.vaiTro === 'SUPER_ADMIN' || user?.vaiTro === 'ADMIN'
    const isShowroomAdmin = user?.vaiTro === 'ADMIN_QUAN_LY_SHOWROOM'

    return useQuery({
        queryKey: ['admin', 'dealer', id, isSuperAdmin ? 'all' : 'showroom'],
        queryFn: async () => {
            const dealers = isSuperAdmin
                ? await adminCustomersApi.getAllDealers()
                : await adminCustomersApi.getShowroomDealers()
            const dealer = dealers.find((item) => item.id === id)
            if (!dealer) {
                throw new Error('Không tìm thấy thông tin dealer')
            }
            return dealer
        },
        enabled: !!user && (isSuperAdmin || isShowroomAdmin) && !!id,
    })
}
