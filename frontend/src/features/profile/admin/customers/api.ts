import { adminHttp } from '../adminHttp'
import type { Customer, CustomerResponse, ShowroomCustomerResponse, DealerListResponse, PageResponse } from './types'

// UC030: Helper để convert từ backend response sang UI model (SUPER_ADMIN)
function mapCustomerResponse(res: CustomerResponse): Customer {
    return {
        id: res.maKhachHang.toString(),
        code: `CUS-${res.maKhachHang.toString().padStart(3, '0')}`,
        name: res.hoTen || '-',
        email: res.email || '-',
        phone: res.sdt || '-',
        country: res.maQuocGia || '-',
        status: res.trangThai === 'HOAT_DONG' ? 'active' : 'inactive',
        createdAt: res.ngayTao || '-',
    }
}

// Helper để convert dealer list response sang UI model
function mapDealerListResponse(res: DealerListResponse): Customer {
    return {
        id: res.maNV.replace('DL-', ''),
        code: res.maNV,
        name: res.hoTen || '-',
        email: '-',
        phone: res.tenShowroom || '-', // Hiển thị showroom ở cột phone
        country: `${res.lichHenPhuTrach} lịch hẹn`,
        status: res.trangThai === 'HOAT_DONG' ? 'active' : 'inactive',
        createdAt: '-',
    }
}

// Helper để convert từ showroom response sang UI model (ADMIN_QUAN_LY_SHOWROOM)
function mapShowroomCustomerResponse(res: ShowroomCustomerResponse): Customer {
    return {
        id: res.maKH.replace('CU-', ''),
        code: res.maKH,
        name: res.hoTen || '-',
        email: res.email || '-',
        phone: res.tenDealer || '-', // Hiển thị tên dealer thay vì phone, fallback khi null
        country: '-',
        status: res.trangThai === 'HOAT_DONG' ? 'active' : 'inactive',
        createdAt: '-',
    }
}

export const adminCustomersApi = {
    /**
     * UC030: Lấy danh sách customers có phân trang (SUPER_ADMIN)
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
     * Lấy customers thuộc showroom (ADMIN_QUAN_LY_SHOWROOM)
     * GET /api/admin/customers/qlshowroom
     * Trả về List, không có pagination
     */
    getShowroomCustomers: (): Promise<Customer[]> => {
        return adminHttp<ShowroomCustomerResponse[]>(`/admin/customers/qlshowroom`).then(
            (customers) => customers.map(mapShowroomCustomerResponse)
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
     * UC030: Cập nhật thông tin customer
     * PUT /api/admin/customers/{maKH}
     */
    updateCustomer: (maKH: number, data: { hoTen: string; email: string; sdt: string; maQuocGia: string }): Promise<Customer> => {
        return adminHttp<CustomerResponse>(`/admin/customers/${maKH}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        }).then(mapCustomerResponse)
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

    /**
     * Lấy danh sách dealers có phân trang (SUPER_ADMIN)
     * GET /api/admin/dealers
     */
    getAllDealers: (): Promise<Customer[]> => {
        return adminHttp<DealerListResponse[]>(`/admin/dealers`).then(
            (dealers) => dealers.map(mapDealerListResponse)
        )
    },

    /**
     * Lấy dealer thuộc showroom (ADMIN_QUAN_LY_SHOWROOM)
     * GET /api/admin/dealers/qlshowroom
     * Trả về List, không có pagination
     */
    getShowroomDealers: (): Promise<Customer[]> => {
        return adminHttp<DealerListResponse[]>(`/admin/dealers/qlshowroom`).then(
            (dealers) => dealers.map(mapDealerListResponse)
        )
    },

}
