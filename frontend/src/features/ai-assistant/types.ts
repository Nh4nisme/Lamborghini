/** Thông tin thực thể liên quan do backend trả về qua SSE event "related". */
export interface ThongTinLienQuan {
    /** Loại thực thể dùng để xác định icon và route điều hướng. */
    type: string // "dongxe", "xe", "tintuc", "showroom"
    id: number | null
    title: string
    description: string
    imageUrl: string
}

/** Một tin nhắn hiển thị trong khung chat AI (của người dùng hoặc trợ lý). */
export interface ChatMessage {
    id: string
    role: 'user' | 'assistant'
    content: string
    timestamp: Date
    /** Danh sách thẻ gợi ý đính kèm bên dưới câu trả lời của trợ lý. */
    relatedInfo?: ThongTinLienQuan[]
}
