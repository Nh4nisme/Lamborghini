import { http } from '../../../../api/http'
import type { Customer } from './types'

function getAuthHeaders(): HeadersInit {
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null
    return token ? { Authorization: `Bearer ${token}` } : {}
}

export const adminCustomersApi = {
    /**
     * Lấy tất cả customers trong hệ thống (admin)
     * GET /api/admin/customers
     */
    getAllCustomers: (): Promise<Customer[]> => {
        return http<Customer[]>('/admin/customers', {
            headers: getAuthHeaders(),
        })
    },

    /**
     * Lấy customer theo ID
     * GET /api/admin/customer/{id}
     */
    getCustomerById: (id: string): Promise<Customer> => {
        return http<Customer>(`/admin/customer/${id}`, {
            headers: getAuthHeaders(),
        })
    },

    /**
     * Tìm kiếm customers
     * GET /api/admin/customers/search?keyword={keyword}
     */
    searchCustomers: (keyword: string): Promise<Customer[]> => {
        return http<Customer[]>(`/admin/customers/search?keyword=${encodeURIComponent(keyword)}`, {
            headers: getAuthHeaders(),
        })
    },

    /**
     * Xóa customer
     * DELETE /api/admin/customer/{id}
     */
    deleteCustomer: (id: string): Promise<void> => {
        return http<void>(`/admin/customer/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
        })
    },

    /**
     * Thêm customer mới
     * POST /api/admin/customer
     */
    createCustomer: (data: Omit<Customer, 'id'>): Promise<Customer> => {
        return http<Customer>('/admin/customer', {
            method: 'POST',
            body: JSON.stringify(data),
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders(),
            },
        })
    },

    /**
     * Cập nhật customer
     * PUT /api/admin/customer/{id}
     */
    updateCustomer: (id: string, data: Partial<Customer>): Promise<Customer> => {
        return http<Customer>(`/admin/customer/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders(),
            },
        })
    },
}
