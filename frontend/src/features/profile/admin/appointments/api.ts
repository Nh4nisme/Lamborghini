import { adminHttp } from '../adminHttp'
import type { Appointment, AppointmentResponse, PageResponse, AppointmentDetailResponse, TransferRequest, DealerResponse } from './types'

// UC035: Helper để convert từ backend response sang UI model
function mapAppointmentResponse(res: AppointmentResponse): Appointment {
    // Map trạng thái
    let status: Appointment['status'] = 'pending'
    let statusLabel = 'Chờ xác nhận'
    
    if (res.tenDealer === 'Chưa phân công') {
        status = 'unassigned'
        statusLabel = 'Chưa phân công'
    } else if (res.trangThai === 'CHO_XAC_NHAN') {
        status = 'pending'
        statusLabel = 'Chờ xác nhận'
    } else if (res.trangThai === 'DA_XAC_NHAN') {
        status = 'confirmed'
        statusLabel = 'Đã xác nhận'
    } else if (res.trangThai === 'HOAN_THANH') {
        status = 'completed'
        statusLabel = 'Hoàn thành'
    } else if (res.trangThai === 'TU_CHOI') {
        status = 'rejected'
        statusLabel = 'Từ chối'
    }

    // Map loại lịch hẹn
    let subject = res.moTaNgan || 'Yêu cầu tư vấn'
    if (res.loaiLichHen === 'LAI_THU') {
        subject = 'Trải nghiệm ' + res.tenXe
    } else if (res.loaiLichHen === 'TU_VAN') {
        subject = 'Tư vấn ' + res.tenXe
    } else if (res.loaiLichHen === 'TU_VAN_TRAI_NGHIEM') {
        subject = 'Tư vấn & Trải nghiệm ' + res.tenXe
    }

    return {
        id: res.maLichHen.toString(),
        code: res.maYeuCau,
        subject,
        customer: res.hoTenLienHe,
        dealer: res.tenDealer,
        status,
        statusLabel,
        showroom: res.tenShowroom,
        model: res.tenXe,
        appointmentDate: res.thoiGianHen,
        createdDate: res.ngayTao,
    }
}

export const adminAppointmentsApi = {
    /**
     * UC035: Lấy danh sách appointments có phân trang (SUPER_ADMIN)
     * GET /api/admin/appointments?page=0&size=10
     */
    getAllAppointments: (page = 0, size = 10): Promise<PageResponse<Appointment>> => {
        return adminHttp<PageResponse<AppointmentResponse>>(`/admin/appointments?page=${page}&size=${size}`).then(
            (pageRes) => ({
                ...pageRes,
                content: pageRes.content.map(mapAppointmentResponse),
            }),
        )
    },

    /**
     * UC035: Lấy appointments thuộc showroom (ADMIN_QUAN_LY_SHOWROOM)
     * GET /api/admin/appointments/qlshowroom?page=0&size=10
     */
    getShowroomAppointments: (page = 0, size = 10): Promise<PageResponse<Appointment>> => {
        return adminHttp<PageResponse<AppointmentResponse>>(`/admin/appointments/qlshowroom?page=${page}&size=${size}`).then(
            (pageRes) => ({
                ...pageRes,
                content: pageRes.content.map(mapAppointmentResponse),
            }),
        )
    },

    /**
     * UC036: Lấy chi tiết appointment theo ID
     * GET /api/admin/appointments/{id}
     */
    getAppointmentById: (id: number): Promise<AppointmentDetailResponse> => {
        return adminHttp<AppointmentDetailResponse>(`/admin/appointments/${id}`)
    },

    /**
     * UC037: Điều chuyển appointment sang Dealer khác
     * PUT /api/admin/appointments/{id}/transfer
     */
    transferAppointment: (id: number, request: TransferRequest): Promise<AppointmentDetailResponse> => {
        console.log('UC037 Transfer Request:', { id, request })
        return adminHttp<AppointmentDetailResponse>(`/admin/appointments/${id}/transfer`, {
            method: 'PUT',
            body: JSON.stringify(request),
        }).catch(error => {
            console.error('UC037 Transfer Error:', error)
            throw error
        })
    },

    /** Dealer đang hoạt động cùng showroom với yêu cầu (để chọn khi phân công / điều chuyển) */
    getAppointmentDealers: (id: number): Promise<DealerResponse[]> => {
        return adminHttp<DealerResponse[]>(`/admin/appointments/${id}/dealers`)
    },

    /** Phân công Dealer cho yêu cầu chưa có người phụ trách */
    assignAppointment: (id: number, maNv: number): Promise<AppointmentDetailResponse> => {
        return adminHttp<AppointmentDetailResponse>(`/admin/appointments/${id}/assign`, {
            method: 'PUT',
            body: JSON.stringify({ maNv }),
        })
    },
}
