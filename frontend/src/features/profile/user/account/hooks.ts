import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../../../../contexts/AuthContext'
import { profileApi } from './api'
import type { CustomerProfileDTO } from './types'

export const useProfile = () =>
    useQuery({
        queryKey: ['profile'],
        queryFn: profileApi.getProfile,
    })

export const useUpdateProfile = () => {
    const queryClient = useQueryClient()
    const { capNhatThongTinUser } = useAuth()

    return useMutation({
        mutationFn: (payload: CustomerProfileDTO) => profileApi.updateProfile(payload),
        onSuccess: (data, payload) => {
            queryClient.setQueryData(['profile'], data)
            // Son - UC013: họ tên gửi lên backend giống cách ghép trong profileApi.updateProfile
            capNhatThongTinUser({ hoTen: `${payload.ho} ${payload.ten}`.trim() })
        },
    })
}
