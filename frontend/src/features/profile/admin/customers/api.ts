import { adminHttp } from '../adminHttp'
import type { Customer, CustomerResponse, PageResponse } from './types'

// UC030: Helper để convert từ backend response sang UI model
function mapCustomerResponse(res: CustomerResponse): Customer {
    return {
        id: res.maKhachHang.toString(),
        code: `CUS-${res.maKhachHang.toString().padStart(3, '0')}`,
        name: res.hoTen,
        email: res.email,
        phone: res.sdt || '-',
        country: res.maQuocGia || '-',
        status: res.trangThai === 'HOAT_DONG' ? 'active' : 'inactive',
        createdAt: res.ngayTao,
    }
}

export const adminCustomersApi = {
    /**
     * UC030: Lấy danh sách customers có phân trang
     * GET /api/admin/customers?page=0&size=10
     */
    getAllCustomers: (page = 0, size = 10): Promise<PageResponse<Customer>> => {
        return adminHttp<PageResponse<CustomerResponse>>(`/admin/customers?page=${page}&size=${size}`).then(
            (pageRes) => ({
                ...pageRes,
                content: pageRes.content.map(mapCustomerResponse),
            }),
        )
    },

    /**
     * Lấy customer theo ID
     * GET /api/admin/customers/{id}
     */
    getCustomerById: (id: string): Promise<Customer> => {
        return adminHttp<CustomerResponse>(`/admin/customers/${id}`).then(mapCustomerResponse)
    },

    /**
     * Xóa customer
     * DELETE /api/admin/customers/{maKH}
     */
    deleteCustomer: (maKH: number): Promise<void> => {
        return adminHttp<void>(`/admin/customers/${maKH}`, {
            method: 'DELETE',
        })
    },
}
