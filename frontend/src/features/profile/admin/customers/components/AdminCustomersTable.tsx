import type { Customer } from '../types'
import { AdminCustomersTableRow } from './AdminCustomersTableRow'

interface Props {
    customers: Customer[]
    onDetail: (customer: Customer) => void
    onDelete?: (customer: Customer) => void // Optional - ẩn nút delete khi undefined
    isShowroomView?: boolean // True nếu đang xem với ADMIN_QUAN_LY_SHOWROOM
}

export function AdminCustomersTable({ customers, onDetail, onDelete, isShowroomView = false }: Props) {
    // Columns thay đổi theo role
    const COLUMNS = isShowroomView 
        ? ['Khách hàng', 'Email', 'Dealer phụ trách', 'Thao tác']
        : ['Khách hàng', 'Email', 'SĐT', 'Quốc gia', 'Thao tác']
    
    const colSpan = COLUMNS.length

    return (
        <div className="overflow-x-auto border border-lambo-pressed">
            <table className="w-full min-w-[1024px] border-collapse">
                <thead>
                    <tr className="h-12 border-b border-lambo-pressed bg-lambo-tertiary font-barlow-text text-sm font-medium uppercase tracking-[0.01em] text-lambo-hover">
                        {isShowroomView ? (
                            <>
                                <th className="px-6 text-left font-medium w-[30%]">{COLUMNS[0]}</th>
                                <th className="px-6 text-left font-medium w-[30%]">{COLUMNS[1]}</th>
                                <th className="px-6 text-left font-medium w-[25%]">{COLUMNS[2]}</th>
                                <th className="px-6 text-left font-medium w-[15%]">{COLUMNS[3]}</th>
                            </>
                        ) : (
                            <>
                                <th className="px-6 text-left font-medium w-[25%]">{COLUMNS[0]}</th>
                                <th className="px-6 text-left font-medium w-[25%]">{COLUMNS[1]}</th>
                                <th className="px-6 text-left font-medium w-[15%]">{COLUMNS[2]}</th>
                                <th className="px-6 text-left font-medium w-[15%]">{COLUMNS[3]}</th>
                                <th className="px-6 text-left font-medium w-[20%]">{COLUMNS[4]}</th>
                            </>
                        )}
                    </tr>
                </thead>
                <tbody>
                    {customers.length === 0 ? (
                        <tr>
                            <td colSpan={colSpan} className="border-t border-lambo-pressed py-12 text-center font-barlow-text text-lambo-secondary/70">
                                Không tìm thấy tài khoản phù hợp.
                            </td>
                        </tr>
                    ) : (
                        customers.map((c, i) => (
                            <AdminCustomersTableRow
                                key={c.id}
                                customer={c}
                                striped={i % 2 === 1}
                                onDetail={onDetail}
                                onDelete={onDelete}
                                isShowroomView={isShowroomView}
                            />
                        ))
                    )}
                </tbody>
            </table>
        </div>
    )
}
