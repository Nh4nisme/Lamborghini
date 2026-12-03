import { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, Loader2, Trash2 } from 'lucide-react'
import { aiAssistantApi } from '../api'
import { useClearSessionMutation } from '../hooks'
import type { ChatMessage, ThongTinLienQuan } from '../types'
import { ChatMessageItem } from './ChatMessageItem'
import { RelatedInfoCard } from './RelatedInfoCard'

/**
 * Cửa sổ chat nổi (floating widget) của AI Assistant, gắn toàn cục trong App.tsx.
 * Quản lý trạng thái đóng/mở, danh sách tin nhắn, sessionId và luồng SSE (EventSource)
 * nhận các sự kiện "chunk", "related", "done" từ backend.
 */
export function ChatWindow() {
    const [isOpen, setIsOpen] = useState(false)
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [inputValue, setInputValue] = useState('')
    const [sessionId, setSessionId] = useState<string | undefined>()
    const [isStreaming, setIsStreaming] = useState(false)
    const [isWaitingFirstChunk, setIsWaitingFirstChunk] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLTextAreaElement>(null)
    const eventSourceRef = useRef<EventSource | null>(null)

    const clearSessionMutation = useClearSessionMutation()

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    useEffect(() => {
        if (isOpen) {
            inputRef.current?.focus()
        }
    }, [isOpen])

    useEffect(() => {
        return () => {
            eventSourceRef.current?.close()
            eventSourceRef.current = null
        }
    }, [])

    /** Đóng kết nối EventSource hiện tại (nếu đang mở) và reset trạng thái streaming. */
    const closeStream = () => {
        if (eventSourceRef.current) {
            eventSourceRef.current.close()
            eventSourceRef.current = null
        }
        setIsStreaming(false)
        setIsWaitingFirstChunk(false)
    }

    /** Gửi câu hỏi tới backend qua SSE và cập nhật dần nội dung trả lời theo từng chunk. */
    const handleSend = () => {
        const trimmed = inputValue.trim()
        if (!trimmed || isStreaming) return

        // Khởi tạo sessionId cố định cho suốt cuộc hội thoại để backend duy trì ChatMemory
        const activeSessionId = sessionId ?? crypto.randomUUID()
        if (!sessionId) {
            setSessionId(activeSessionId)
        }

        const userMessage: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            content: trimmed,
            timestamp: new Date(),
        }

        const assistantId = (Date.now() + 1).toString()
        let hasCreatedAssistantMessage = false

        setMessages((prev) => [...prev, userMessage])
        setInputValue('')
        setIsStreaming(true)
        setIsWaitingFirstChunk(true)

        eventSourceRef.current?.close()
        const eventSource = new EventSource(aiAssistantApi.getChatStreamUrl(trimmed, activeSessionId))
        eventSourceRef.current = eventSource

        eventSource.addEventListener('chunk', (event) => {
            try {
                const payload = JSON.parse((event as MessageEvent).data) as { text?: string }
                const chunkText = payload.text ?? ''
                if (!chunkText) return

                setIsWaitingFirstChunk(false)
                if (!hasCreatedAssistantMessage) {
                    hasCreatedAssistantMessage = true
                    setMessages((prev) => [
                        ...prev,
                        {
                            id: assistantId,
                            role: 'assistant',
                            content: chunkText,
                            timestamp: new Date(),
                        },
                    ])
                } else {
                    setMessages((prev) =>
                        prev.map((msg) =>
                            msg.id === assistantId
                                ? { ...msg, content: msg.content + chunkText }
                                : msg
                        )
                    )
                }
            } catch (err) {
                console.error('Parse chunk error:', err)
            }
        })

        eventSource.addEventListener('related', (event) => {
            try {
                const relatedInfo = JSON.parse((event as MessageEvent).data) as ThongTinLienQuan[]
                if (!Array.isArray(relatedInfo) || relatedInfo.length === 0) return

                setMessages((prev) =>
                    prev.map((msg) =>
                        msg.id === assistantId ? { ...msg, relatedInfo } : msg
                    )
                )
            } catch (err) {
                console.error('Parse related info error:', err)
            }
        })

        eventSource.addEventListener('done', () => {
            closeStream()
        })

        eventSource.onerror = (err) => {
            console.error('Chat stream error:', err)
            closeStream()
            if (!hasCreatedAssistantMessage) {
                setMessages((prev) => [
                    ...prev,
                    {
                        id: assistantId,
                        role: 'assistant',
                        content: 'Xin lỗi, tôi đang gặp sự cố kỹ thuật. Vui lòng thử lại sau.',
                        timestamp: new Date(),
                    },
                ])
            }
        }
    }

    const handleClearChat = async () => {
        closeStream()
        if (sessionId) {
            try {
                await clearSessionMutation.mutateAsync(sessionId)
            } catch (error) {
                console.error('Clear session error:', error)
            }
        }
        setMessages([])
        setSessionId(undefined)
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSend()
        }
    }

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed top-1/3 right-6 z-50 w-14 h-14 bg-lambo-primary hover:bg-lambo-hover active:bg-lambo-pressed text-lambo-bold-black rounded-full shadow-lg transition-all duration-300 flex items-center justify-center group"
                aria-label="Mở chat AI"
            >
                <MessageCircle className="w-6 h-6" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
            </button>
        )
    }

    return (
        <div className="fixed top-1/3 right-6 z-50 w-[calc(100vw-3rem)] sm:w-[400px] h-[600px] max-h-[62vh] bg-lambo-dark-light border border-lambo-primary/30 rounded-lg shadow-2xl flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-lambo-primary/30 bg-lambo-dark">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-lambo-primary rounded-full flex items-center justify-center">
                        <MessageCircle className="w-5 h-5 text-lambo-bold-black" />
                    </div>
                    <div>
                        <h3 className="font-barlow text-lg font-semibold text-white">
                            Trợ lý AI
                        </h3>
                        <p className="text-xs text-gray-400">Lamborghini Vietnam</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {messages.length > 0 && (
                        <button
                            onClick={handleClearChat}
                            className="p-2 text-gray-400 hover:text-lambo-primary transition-colors"
                            aria-label="Xóa cuộc hội thoại"
                            disabled={clearSessionMutation.isPending}
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    )}
                    <button
                        onClick={() => setIsOpen(false)}
                        className="p-2 text-gray-400 hover:text-white transition-colors"
                        aria-label="Đóng chat"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center px-6">
                        <div className="w-20 h-20 bg-lambo-primary/10 rounded-full flex items-center justify-center mb-4">
                            <MessageCircle className="w-10 h-10 text-lambo-primary" />
                        </div>
                        <h4 className="font-barlow text-xl font-semibold text-white mb-2">
                            Xin chào!
                        </h4>
                        <p className="text-gray-400 text-sm">
                            Tôi là trợ lý AI của Lamborghini. Tôi có thể giúp bạn tìm hiểu về các dòng xe, tin tức, showroom và dịch vụ.
                        </p>
                        <div className="mt-6 space-y-2 w-full">
                            <button
                                onClick={() => setInputValue('Cho tôi biết về dòng xe Revuelto')}
                                className="w-full p-3 bg-lambo-dark hover:bg-lambo-dark-light border border-lambo-primary/20 hover:border-lambo-primary/50 rounded text-sm text-left text-gray-300 transition-all"
                            >
                                Cho tôi biết về dòng xe Revuelto
                            </button>
                            <button
                                onClick={() => setInputValue('Showroom ở đâu?')}
                                className="w-full p-3 bg-lambo-dark hover:bg-lambo-dark-light border border-lambo-primary/20 hover:border-lambo-primary/50 rounded text-sm text-left text-gray-300 transition-all"
                            >
                                Showroom ở đâu?
                            </button>
                        </div>
                    </div>
                ) : (
                    <>
                        {messages.map((msg) => (
                            <div key={msg.id}>
                                <ChatMessageItem message={msg} />
                                {msg.relatedInfo && msg.relatedInfo.length > 0 && (
                                    <div className="mt-3 space-y-2">
                                        {msg.relatedInfo.map((info, idx) => (
                                            <RelatedInfoCard key={idx} info={info} />
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                        {isWaitingFirstChunk && (
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 bg-lambo-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                                    <MessageCircle className="w-4 h-4 text-lambo-primary" />
                                </div>
                                <div className="bg-lambo-dark p-3 rounded-lg">
                                    <Loader2 className="w-5 h-5 text-lambo-primary animate-spin" />
                                </div>
                            </div>
                        )}
                    </>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-lambo-primary/30 bg-lambo-dark">
                <div className="flex items-end gap-2">
                    <textarea
                        ref={inputRef}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Nhập tin nhắn..."
                        rows={1}
                        maxLength={500}
                        className="flex-1 bg-lambo-dark-light border border-lambo-primary/20 focus:border-lambo-primary rounded-lg px-4 py-2 text-white placeholder-gray-500 resize-none focus:outline-none focus:ring-2 focus:ring-lambo-primary/50 transition-all"
                        disabled={isStreaming}
                    />
                    <button
                        onClick={handleSend}
                        disabled={!inputValue.trim() || isStreaming}
                        className="p-2 bg-lambo-primary hover:bg-lambo-hover active:bg-lambo-pressed disabled:bg-lambo-disabled disabled:cursor-not-allowed text-lambo-bold-black rounded-lg transition-all duration-300 flex items-center justify-center"
                        aria-label="Gửi tin nhắn"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                    {inputValue.length}/500 ký tự
                </p>
            </div>
        </div>
    )
}
