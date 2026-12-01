import { useMemo, useState } from 'react'
import { ScrollToTop } from '../../../../components/feedback'
import {
    PAGE_SIZE,
    type Customer,
    type CustomerTabKey,
    AdminCustomersHeader,
    AdminCustomersToolbar,
    AdminCustomersTabs,
    AdminCustomersTable,
    AdminCustomersTableFooter,
    useAdminCustomers,
    useDeleteAdminCustomer,
} from '../../../../features/profile/admin/customers'

export default function AdminCustomersPage() {
    const [query, setQuery] = useState('')
    const [tab, setTab] = useState<CustomerTabKey>('customer')
    const [page, setPage] = useState(1)

    // Fetch data từ API
    const { data: customers = [], isLoading, isError, error } = useAdminCustomers()
    const { mutate: deleteCustomer } = useDeleteAdminCustomer()

    const counts = useMemo(
        () => ({
            customer: customers.length,
            dealer: 12, // TODO: Tính từ API khi có
        }),
        [customers],
    )

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        if (!q) return customers
        return customers.filter((c) =>
            [c.name, c.email, c.code].some((v) => v.toLowerCase().includes(q)),
        )
    }, [customers, query])

    const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
    const currentPage = Math.min(page, pageCount)
    const start = (currentPage - 1) * PAGE_SIZE
    const pageItems = filtered.slice(start, start + PAGE_SIZE)

    const handleDelete = (customer: Customer) => {
        if (window.confirm(`Xóa tài khoản ${customer.name}?`)) {
            deleteCustomer(customer.id, {
                onSuccess: () => {
                    alert('Đã xóa thành công!')
                },
                onError: (error) => {
                    alert('Xóa thất bại: ' + error.message)
                },
            })
        }
    }

    return (
        <>
            <ScrollToTop />
            <div className="min-h-screen bg-lambo-bold-black px-4 py-8 md:px-8">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-12">
                    <AdminCustomersHeader />

                    <AdminCustomersToolbar
                        query={query}
                        onQueryChange={(v) => {
                            setQuery(v)
                            setPage(1)
                        }}
                        onFilter={() => alert('Tính năng đang phát triển')}
                    />

                    <AdminCustomersTabs
                        active={tab}
                        onChange={(t) => {
                            setTab(t)
                            setPage(1)
                        }}
                        counts={counts}
                    />

                    {/* Loading State */}
                    {isLoading && (
                        <div className="flex items-center justify-center py-20">
                            <div className="h-12 w-12 animate-spin rounded-full border-4 border-lambo-primary border-t-transparent"></div>
                        </div>
                    )}

                    {/* Error State */}
                    {isError && (
                        <div className="rounded border border-red-500 bg-red-500/10 px-6 py-4 text-center">
                            <p className="text-red-500 font-semibold">Lỗi khi tải dữ liệu</p>
                            <p className="text-red-400 text-sm mt-2">{error?.message || 'Vui lòng thử lại sau'}</p>
                        </div>
                    )}

                    {/* Table */}
                    {!isLoading && !isError && (
                        <>
                            <AdminCustomersTable
                                customers={pageItems}
                                onDetail={() => alert('Tính năng đang phát triển')}
                                onDelete={handleDelete}
                            />

                            <AdminCustomersTableFooter
                                page={currentPage}
                                pageCount={pageCount}
                                from={filtered.length ? start + 1 : 0}
                                to={start + pageItems.length}
                                total={filtered.length}
                                onPageChange={setPage}
                            />
                        </>
                    )}
                </div>
            </div>
        </>
    )
}
