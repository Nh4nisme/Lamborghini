import { useState } from 'react'
import { PAGE_SIZE } from './models'

// Phân trang phía client giống trang Danh mục xe: cùng PAGE_SIZE, props khớp AdminModelsTableFooter.
export function usePagination<T>(items: T[]) {
    const [page, setPage] = useState(1)
    const pageCount = Math.max(1, Math.ceil(items.length / PAGE_SIZE))
    const current = Math.min(page, pageCount)
    const start = (current - 1) * PAGE_SIZE
    const pageItems = items.slice(start, start + PAGE_SIZE)

    return {
        pageItems,
        resetPage: () => setPage(1),
        footer: {
            page: current,
            pageCount,
            from: items.length ? start + 1 : 0,
            to: start + pageItems.length,
            total: items.length,
            onPageChange: setPage,
        },
    }
}
