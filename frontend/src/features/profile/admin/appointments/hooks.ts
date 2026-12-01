import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminAppointmentsApi } from './api'

/**
 * UC035: Hook lấy danh sách appointments có phân trang
 */
export const useAdminAppointments = (page = 0, size = 10) =>
    useQuery({
        queryKey: ['admin', 'appointments', page, size],
        queryFn: () => adminAppointmentsApi.getAllAppointments(page, size),
    })

/**
 * UC036: Hook lấy chi tiết appointment theo ID
 */
export const useAdminAppointmentById = (id: number) =>
    useQuery({
        queryKey: ['admin', 'appointments', id],
        queryFn: () => adminAppointmentsApi.getAppointmentById(id),
        enabled: !!id,
    })

/**
 * UC037: Hook điều chuyển appointment
 */
export const useTransferAppointment = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, request }: { id: number; request: { maNvMoi: number; lyDo: string } }) =>
            adminAppointmentsApi.transferAppointment(id, request),
        onSuccess: () => {
            // Invalidate tất cả queries liên quan đến appointments
            queryClient.invalidateQueries({ queryKey: ['admin', 'appointments'] })
        },
    })
}

/** Dealer cùng showroom với yêu cầu; chỉ tải khi cần (mở modal / có form điều chuyển) */
export const useAppointmentDealers = (id: number, enabled = true) =>
    useQuery({
        queryKey: ['admin', 'appointments', id, 'dealers'],
        queryFn: () => adminAppointmentsApi.getAppointmentDealers(id),
        enabled: enabled && !!id,
        retry: false,
    })

/** Phân công Dealer cho yêu cầu chưa có người phụ trách */
export const useAssignAppointment = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, maNv }: { id: number; maNv: number }) => adminAppointmentsApi.assignAppointment(id, maNv),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'appointments'] }),
    })
}
