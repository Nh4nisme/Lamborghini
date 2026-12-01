import type { Customer } from '../types'

interface Props {
    customer: Customer
    striped: boolean
    onDetail: (customer: Customer) => void
    onDelete?: (customer: Customer) => void // Optional - ẩn nút delete khi undefined
    isShowroomView?: boolean // True nếu đang xem với ADMIN_QUAN_LY_SHOWROOM
}

export function AdminCustomersTableRow({ customer, striped, onDetail, onDelete, isShowroomView = false }: Props) {
    const statusText = customer.status === 'active' ? 'Đang hoạt động' : 'Bị khóa'
    const statusColor = customer.status === 'active' ? 'text-lambo-primary' : 'text-red-500'

    return (
        <tr
            className={`h-20 border-t border-lambo-pressed font-barlow-text ${
                striped ? 'bg-lambo-tertiary' : 'bg-lambo-bold-black'
            }`}
        >
            {/* Khách hàng */}
            <td className="px-6">
                <p className="text-lg font-semibold text-lambo-secondary">{customer.name}</p>
                <p className={`mt-1 text-xs ${statusColor}`}>{customer.code} · {statusText}</p>
            </td>
            
            {/* Email */}
            <td className="px-6 text-sm text-lambo-secondary">{customer.email}</td>
            
            {isShowroomView ? (
                /* Showroom view: chỉ hiển thị Dealer phụ trách */
                <td className="px-6 text-sm text-lambo-secondary">{customer.phone}</td>
            ) : (
                /* Super Admin view: hiển thị SĐT và Quốc gia */
                <>
                    <td className="px-6 text-sm text-lambo-secondary">{customer.phone}</td>
                    <td className="px-6 text-sm text-lambo-secondary">{customer.country}</td>
                </>
            )}
            
            {/* Thao tác */}
            <td className="px-6">
                <div className="flex gap-3">
                    <button
                        onClick={() => onDetail(customer)}
                        className="h-10 flex-1 bg-lambo-secondary text-sm font-bold uppercase tracking-wider text-lambo-bold-black transition-colors hover:bg-lambo-hover active:bg-lambo-pressed"
                    >
                        Chi tiết
                    </button>
                    {onDelete && (
                        <button
                            onClick={() => onDelete(customer)}
                            className="h-10 flex-1 bg-lambo-secondary text-sm font-bold uppercase tracking-wider text-lambo-bold-black transition-colors hover:bg-lambo-hover active:bg-lambo-pressed"
                        >
                            Xóa
                        </button>
                    )}
                </div>
            </td>
        </tr>
    )
}
