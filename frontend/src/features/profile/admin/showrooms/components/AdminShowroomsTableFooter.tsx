import { ChevronLeft, ChevronRight } from 'lucide-react'

export function AdminShowroomsTableFooter({
  page,
  pageCount,
  from,
  to,
  total,
  onPageChange,
}: {
  page: number
  pageCount: number
  from: number
  to: number
  total: number
  onPageChange: (page: number) => void
}) {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 pb-2 text-sm text-gray-400">
      <p>
        Hiển thị <span className="text-lambo-primary font-semibold">{from}</span> đến{' '}
        <span className="text-lambo-primary font-semibold">{to}</span> trong tổng số{' '}
        <span className="text-lambo-primary font-semibold">{total}</span> showroom
      </p>

      {pageCount > 1 && (
        <div className="flex items-center gap-2">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1}
            className="p-2 border border-lambo-primary text-lambo-secondary hover:bg-lambo-primary hover:text-lambo-bold-black disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-lambo-secondary transition-colors"
            aria-label="Trang trước"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <span className="px-4 py-2 text-lambo-secondary font-semibold">
            Trang {page} / {pageCount}
          </span>

          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page === pageCount}
            className="p-2 border border-lambo-primary text-lambo-secondary hover:bg-lambo-primary hover:text-lambo-bold-black disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-lambo-secondary transition-colors"
            aria-label="Trang sau"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  )
}
