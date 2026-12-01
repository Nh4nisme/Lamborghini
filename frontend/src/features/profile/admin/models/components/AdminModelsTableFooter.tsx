import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { PaginationInfo } from '../types'

interface AdminModelsTableFooterProps extends PaginationInfo {
    onPageChange: (page: number) => void
    /** Đơn vị hiển thị, mặc định 'mẫu xe'; các danh sách admin khác truyền vào để dùng chung footer */
    unit?: string
}

export function AdminModelsTableFooter({ page, pageCount, from, to, total, onPageChange, unit = 'mẫu xe' }: AdminModelsTableFooterProps) {
    return (
        <div className="flex items-center justify-between font-barlow-text">
            <p className="text-sm text-lambo-primary/70">
                Hiển thị {from}–{to} / {total} {unit}
            </p>
            <nav className="flex items-center gap-3" aria-label="Phân trang">
                <button
                    aria-label="Trang trước"
                    disabled={page <= 1}
                    onClick={() => onPageChange(page - 1)}
                    className="p-1 text-lambo-primary transition-colors hover:text-lambo-hover disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <ChevronLeft className="h-4 w-4" />
                </button>
                {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
                    <button
                        key={n}
                        onClick={() => onPageChange(n)}
                        aria-current={n === page}
                        className={`h-12 w-12 text-sm font-semibold transition-colors ${
                            n === page
                                ? 'bg-lambo-primary text-lambo-bold-black'
                                : 'bg-lambo-tertiary text-lambo-secondary hover:bg-lambo-pressed'
                        }`}
                    >
                        {n}
                    </button>
                ))}
                <button
                    aria-label="Trang sau"
                    disabled={page >= pageCount}
                    onClick={() => onPageChange(page + 1)}
                    className="p-1 text-lambo-primary transition-colors hover:text-lambo-hover disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <ChevronRight className="h-4 w-4" />
                </button>
            </nav>
        </div>
    )
}
