import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { NOTIFICATIONS_QUERY_KEY } from '../../../notifications'
import { appointmentApi } from './api'

export const useMyAppointments = () =>
    useQuery({
        queryKey: ['my-appointments'],
        queryFn: appointmentApi.getMyAppointments,
    })

export const useAppointmentDetail = (id: number | null) =>
    useQuery({
        queryKey: ['appointment-detail', id],
        queryFn: () => appointmentApi.getAppointmentDetail(id!),
        enabled: id !== null,
    })

export const useCancelAppointment = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: appointmentApi.cancelAppointment,
        onSuccess: (_data, id) => {
            queryClient.invalidateQueries({ queryKey: ['my-appointments'] })
            queryClient.invalidateQueries({ queryKey: ['appointment-detail', id] })
            queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY })
        },
    })
}

export const useRescheduleAppointment = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: appointmentApi.rescheduleAppointment,
        onSuccess: (_data, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['my-appointments'] })
            queryClient.invalidateQueries({ queryKey: ['appointment-detail', id] })
            queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY })
        },
    })
}
