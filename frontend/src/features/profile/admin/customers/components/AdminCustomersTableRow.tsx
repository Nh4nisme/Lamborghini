import type { Customer } from '../types'

const CUSTOMER_GRID = 'grid grid-cols-[2fr_1.5fr_1fr_1fr_1fr] gap-4 px-6'

interface Props {
    customer: Customer
    striped: boolean
    onDetail: (customer: Customer) => void
    onDelete: (customer: Customer) => void
}

export function AdminCustomersTableRow({ customer, striped, onDetail, onDelete }: Props) {
    const statusText = customer.status === 'active' ? 'Đang hoạt động' : 'Bị khóa'
    const statusColor = customer.status === 'active' ? 'text-lambo-primary' : 'text-red-500'

    return (
        <div
            className={`${CUSTOMER_GRID} h-20 items-center border-t border-lambo-pressed font-barlow-text ${
                striped ? 'bg-lambo-tertiary' : 'bg-lambo-bold-black'
            }`}
        >
            <div>
                <p className="text-lg font-semibold text-lambo-secondary">{customer.name}</p>
                <p className={`mt-1 text-xs ${statusColor}`}>{customer.code} · {statusText}</p>
            </div>
            <span className="text-sm text-lambo-secondary">{customer.email}</span>
            <span className="text-sm text-lambo-secondary">{customer.phone}</span>
            <span className="text-sm text-lambo-secondary">{customer.country}</span>
            <div className="flex gap-3">
                <button
                    onClick={() => onDetail(customer)}
                    className="h-10 w-33 bg-lambo-secondary text-sm font-bold uppercase tracking-wider text-lambo-bold-black transition-colors hover:bg-lambo-hover active:bg-lambo-pressed"
                >
                    Chi tiết
                </button>
                <button
                    onClick={() => onDelete(customer)}
                    className="h-10 w-22 bg-lambo-secondary text-sm font-bold uppercase tracking-wider text-lambo-bold-black transition-colors hover:bg-lambo-hover active:bg-lambo-pressed"
                >
                    Xóa
                </button>
            </div>
        </div>
    )
}
