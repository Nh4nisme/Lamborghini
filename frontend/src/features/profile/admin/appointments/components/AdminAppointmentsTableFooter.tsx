import { ChevronLeft, ChevronRight } from 'lucide-react'

interface Props {
    page: number
    pageCount: number
    from: number
    to: number
    total: number
    onPageChange: (page: number) => void
}

export function AdminAppointmentsTableFooter({ page, pageCount, from, to, total, onPageChange }: Props) {
    return (
        <div className="mt-9 flex flex-wrap items-end justify-between gap-4">
            <p className="text-sm text-lambo-hover">
                Hiển thị {from}–{to} / {total} yêu cầu & lịch hẹn
            </p>
            <nav aria-label="Phân trang" className="flex items-center gap-1.5">
                <button
                    type="button"
                    disabled={page === 1}
                    aria-label="Trang trước"
                    onClick={() => onPageChange(page - 1)}
                    className="p-2 text-lambo-primary disabled:opacity-50"
                >
                    <ChevronLeft size={18} />
                </button>
                <span aria-current="page" className="flex h-12 w-12 items-center justify-center bg-lambo-primary text-sm text-lambo-bold-black">
                    {page}
                </span>
                <button
                    type="button"
                    disabled={page >= pageCount}
                    aria-label="Trang sau"
                    onClick={() => onPageChange(page + 1)}
                    className="p-2 text-lambo-primary disabled:opacity-50"
                >
                    <ChevronRight size={18} />
                </button>
            </nav>
        </div>
    )
}
