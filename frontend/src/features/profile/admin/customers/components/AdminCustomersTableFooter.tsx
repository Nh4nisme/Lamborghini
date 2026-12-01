import { ChevronLeft, ChevronRight } from 'lucide-react'

interface Props {
    page: number
    pageCount: number
    from: number
    to: number
    total: number
    onPageChange: (page: number) => void
}

export function AdminCustomersTableFooter({ page, pageCount, from, to, total, onPageChange }: Props) {
    return (
        <div className="flex flex-col gap-4 font-barlow-text md:flex-row md:items-center md:justify-between">
            <p className="text-sm text-lambo-secondary/70">
                Hiển thị {from}–{to} / {total} Customer
            </p>
            <nav className="flex items-center gap-2" aria-label="Phân trang">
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
                        className={`h-10 w-10 text-sm font-semibold transition-colors ${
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
