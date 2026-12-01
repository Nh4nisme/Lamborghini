import type { Customer } from '../types'
import { AdminCustomersTableRow } from './AdminCustomersTableRow'

const CUSTOMER_GRID = 'grid grid-cols-[2fr_1.5fr_1fr_1fr_1fr] gap-4 px-6'
const COLUMNS = ['Khách hàng', 'Email', 'SĐT', 'Quốc gia', 'Thao tác']

interface Props {
    customers: Customer[]
    onDetail: (customer: Customer) => void
    onDelete: (customer: Customer) => void
}

export function AdminCustomersTable({ customers, onDetail, onDelete }: Props) {
    return (
        <div className="overflow-x-auto border border-lambo-pressed">
            <div className="min-w-[1024px]">
                <div className={`${CUSTOMER_GRID} h-12 items-center bg-lambo-tertiary font-barlow-text text-sm font-medium uppercase tracking-[0.01em] text-lambo-hover`}>
                    {COLUMNS.map((c) => (
                        <span key={c}>{c}</span>
                    ))}
                </div>
                {customers.length === 0 ? (
                    <div className="border-t border-lambo-pressed py-12 text-center font-barlow-text text-lambo-secondary/70">
                        Không tìm thấy tài khoản phù hợp.
                    </div>
                ) : (
                    customers.map((c, i) => (
                        <AdminCustomersTableRow
                            key={c.id}
                            customer={c}
                            striped={i % 2 === 1}
                            onDetail={onDetail}
                            onDelete={onDelete}
                        />
                    ))
                )}
            </div>
        </div>
    )
}
