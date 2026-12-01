import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ScrollToTop, ConfirmDialog } from '../../../../components/feedback'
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
import { useAuth } from '../../../../contexts/AuthContext'
import { useToast } from '../../../../contexts/ToastContext'

export default function AdminCustomersPage() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const toast = useToast()
    const isSuperAdmin = user?.vaiTro === 'SUPER_ADMIN'
    
    const [query, setQuery] = useState('')
    const [tab, setTab] = useState<CustomerTabKey>('customer')
    const [page, setPage] = useState(0) // Spring pagination bắt đầu từ 0
    
    // Confirm dialog state
    const [confirmDialog, setConfirmDialog] = useState<{
        isOpen: boolean
        customer: Customer | null
    }>({ isOpen: false, customer: null })

    // UC030: Fetch data từ API với phân trang (tự động detect role)
    const { data: pageData, isLoading, isError, error } = useAdminCustomers(page, PAGE_SIZE)
    const { mutate: deleteCustomer } = useDeleteAdminCustomer()

    const customers = useMemo(() => pageData?.content || [], [pageData])
    const totalElements = pageData?.totalElements || 0
    const totalPages = pageData?.totalPages || 1

    const counts = useMemo(
        () => ({
            customer: totalElements,
            dealer: 0, // TODO: Tính từ API khi có
        }),
        [totalElements],
    )

    // Client-side filtering cho search
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        if (!q) return customers
        return customers.filter((c) =>
            [c.name, c.email, c.code, c.phone].some((v) => v.toLowerCase().includes(q)),
        )
    }, [customers, query])

    const handleDelete = (customer: Customer) => {
        if (!isSuperAdmin) {
            toast.error('Bạn không có quyền xóa customer')
            return
        }
        
        // Open confirm dialog
        setConfirmDialog({ isOpen: true, customer })
    }
    
    const confirmDelete = () => {
        const customer = confirmDialog.customer
        if (!customer) return
        
        deleteCustomer(parseInt(customer.id), {
            onSuccess: () => {
                toast.success('Đã xóa tài khoản customer thành công!')
            },
            onError: (error) => {
                toast.error('Xóa thất bại: ' + error.message)
            },
        })
    }

    const handleDetail = (customer: Customer) => {
        navigate(`/my-space/admin/customers/${customer.id}`)
    }

    // Pagination: nếu đang search thì dùng client-side, nếu không thì dùng server-side
    const isSearching = query.trim().length > 0
    const displayItems = isSearching ? filtered : customers
    const displayTotal = isSearching ? filtered.length : totalElements
    const displayPageCount = isSearching ? Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)) : totalPages

    // Client-side pagination cho search results
    const clientStart = isSearching ? page * PAGE_SIZE : 0
    const pageItems = isSearching ? filtered.slice(clientStart, clientStart + PAGE_SIZE) : customers

    const from = displayItems.length ? (page * PAGE_SIZE) + 1 : 0
    const to = Math.min((page + 1) * PAGE_SIZE, displayTotal)

    return (
        <>
            <ScrollToTop />
            <div className="min-h-screen bg-lambo-bold-black px-4 py-8 md:px-8">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-12">
                    <AdminCustomersHeader />
                    
                    {/* Role indicator */}
                    {!isSuperAdmin && (
                        <div className="rounded border border-lambo-primary/30 bg-lambo-primary/5 px-4 py-3">
                            <p className="text-sm text-gray-300">
                                <span className="text-lambo-primary font-semibold">Quản lý Showroom:</span> Bạn chỉ xem được khách hàng có lịch hẹn tại showroom của bạn.
                            </p>
                        </div>
                    )}

                    <AdminCustomersToolbar
                        query={query}
                        onQueryChange={(v) => {
                            setQuery(v)
                            setPage(0)
                        }}
                        onFilter={() => toast.info('Tính năng đang phát triển')}
                    />

                    <AdminCustomersTabs
                        active={tab}
                        onChange={(t) => {
                            setTab(t)
                            setPage(0)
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
                                onDetail={handleDetail}
                                onDelete={isSuperAdmin ? handleDelete : undefined}
                                isShowroomView={!isSuperAdmin}
                            />

                            <AdminCustomersTableFooter
                                page={page + 1} // UI hiển thị từ 1
                                pageCount={displayPageCount}
                                from={from}
                                to={to}
                                total={displayTotal}
                                onPageChange={(p) => setPage(p - 1)} // Convert về 0-indexed
                            />
                        </>
                    )}
                </div>
            </div>
            
            {/* Confirm Delete Dialog */}
            <ConfirmDialog
                isOpen={confirmDialog.isOpen}
                onClose={() => setConfirmDialog({ isOpen: false, customer: null })}
                onConfirm={confirmDelete}
                title={`Xóa tài khoản ${confirmDialog.customer?.name}?`}
                message={`Xóa CU-${confirmDialog.customer?.code} - Trần Quốc Bảo? Thao tác này không thể hoàn tác.`}
                confirmText="Xác nhận xóa"
                cancelText="Hủy, giữ lại khách"
                variant="danger"
            />
        </>
    )
}
