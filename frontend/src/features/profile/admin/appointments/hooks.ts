import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminAppointmentsApi } from './api'
import { useAuth } from '../../../../contexts/AuthContext'
import { NOTIFICATIONS_QUERY_KEY } from '../../../notifications'

/**
 * UC035: Hook lấy danh sách appointments có phân trang
 * Tự động detect role:
 * - SUPER_ADMIN: Gọi /api/admin/appointments
 * - ADMIN_QUAN_LY_SHOWROOM: Gọi /api/admin/appointments/qlshowroom
 */
export const useAdminAppointments = (page = 0, size = 10) => {
    const { user } = useAuth()
    const isSuperAdmin = user?.vaiTro === 'SUPER_ADMIN'
    const isShowroomAdmin = user?.vaiTro === 'ADMIN_QUAN_LY_SHOWROOM'

    return useQuery({
        queryKey: ['admin', 'appointments', isSuperAdmin ? 'all' : 'showroom', page, size],
        queryFn: async () => {
            if (isSuperAdmin) {
                return adminAppointmentsApi.getAllAppointments(page, size)
            } else if (isShowroomAdmin) {
                return adminAppointmentsApi.getShowroomAppointments(page, size)
            }
        },
        enabled: !!user && (isSuperAdmin || isShowroomAdmin),
    })
}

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
            queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY })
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
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'appointments'] })
            queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY })
        },
    })
}
