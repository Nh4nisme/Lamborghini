import { http } from '../../api/http'

/** Các hàm giao tiếp API Backend cho tính năng AI Assistant. */
export const aiAssistantApi = {
    /** Xóa lịch sử hội thoại của phiên chat hiện tại trên server (ChatMemory). */
    clearSession: (sessionId: string) =>
        http<void>(`/ai-assistant/session/${sessionId}`, {
            method: 'DELETE',
        }),

    /** Tạo URL cho kết nối Server-Sent Events (EventSource) để nhận phản hồi AI theo luồng. */
    getChatStreamUrl: (message: string, sessionId: string) => {
        const params = new URLSearchParams({ message, sessionId })
        return `/api/ai-assistant/chat/stream?${params}`
    },
}
