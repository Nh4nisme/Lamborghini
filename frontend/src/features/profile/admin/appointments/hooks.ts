import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminAppointmentsApi } from './api'
import type { TransferRequest } from './types'

const detailKey = (id: number) => ['admin', 'appointments', 'detail', id]

export const useAdminAppointmentDetail = (id: number) =>
    useQuery({
        queryKey: detailKey(id),
        queryFn: () => adminAppointmentsApi.getDetail(id),
        enabled: Number.isInteger(id) && id > 0,
        retry: false,
    })

// Backend trả lại chi tiết mới nên ghi thẳng vào cache, trang tự cập nhật Dealer hiện tại và lịch sử.
export const useTransferAppointment = (id: number) => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (body: TransferRequest) => adminAppointmentsApi.transfer(id, body),
        onSuccess: (detail) => queryClient.setQueryData(detailKey(id), detail),
    })
}
