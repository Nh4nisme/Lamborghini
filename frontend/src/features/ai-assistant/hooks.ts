import { useMutation } from '@tanstack/react-query'
import { aiAssistantApi } from './api'

/** Hook gọi API xóa lịch sử phiên chat AI phía backend. */
export const useClearSessionMutation = () => {
    return useMutation({
        mutationFn: (sessionId: string) => aiAssistantApi.clearSession(sessionId),
    })
}
