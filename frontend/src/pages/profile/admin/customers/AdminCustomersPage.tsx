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
    useAdminDealer,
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
    const [status, setStatus] = useState('all')
    const [page, setPage] = useState(0)
    
    // Confirm dialog state
    const [confirmDialog, setConfirmDialog] = useState<{
        isOpen: boolean
        customer: Customer | null
    }>({ isOpen: false, customer: null })

    // Fetch customers hoặc dealers tùy theo tab
    const { data: customersPageData, isLoading: loadingCustomers, isError: errorCustomers, error: errorCustomersMsg } = useAdminCustomers(page, PAGE_SIZE)
    const { data: dealersPageData, isLoading: loadingDealers, isError: errorDealers, error: errorDealersMsg } = useAdminDealer(page, PAGE_SIZE)
    const { mutate: deleteCustomer } = useDeleteAdminCustomer()

    // Lấy data tùy theo tab
    const pageData = tab === 'customer' ? customersPageData : dealersPageData
    const isLoading = tab === 'customer' ? loadingCustomers : loadingDealers
    const isError = tab === 'customer' ? errorCustomers : errorDealers
    const error = tab === 'customer' ? errorCustomersMsg : errorDealersMsg

    const items = useMemo(() => pageData?.content || [], [pageData])
    const totalElements = pageData?.totalElements || 0
    const totalPages = pageData?.totalPages || 1

    const counts = useMemo(
        () => ({
            customer: customersPageData?.totalElements || 0,
            dealer: dealersPageData?.totalElements || 0,
        }),
        [customersPageData?.totalElements, dealersPageData?.totalElements],
    )

    // Client-side filtering cho search và status
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        return items.filter((item) => {
            // Filter theo query - guard null/undefined trước khi gọi toLowerCase()
            const matchesQuery =
                !q ||
                [item.name, item.email, item.code, item.phone].some((v) => (v ?? '').toLowerCase().includes(q))
            
            // Filter theo status
            const matchesStatus = status === 'all' || 
                (status === 'HOAT_DONG' && item.status === 'active') ||
                (status === 'BI_KHOA' && item.status === 'inactive')

            return matchesQuery && matchesStatus
        })
    }, [items, query, status])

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
                setConfirmDialog({ isOpen: false, customer: null })
            },
            onError: (error) => {
                toast.error('Xóa thất bại: ' + error.message)
            },
        })
    }

    const handleDetail = (customer: Customer) => {
        if (tab === 'customer') {
            navigate(`/my-space/admin/customers/${customer.id}`)
        } else {
            navigate(`/my-space/admin/dealers/${customer.id}`)
        }
    }

    // Pagination
    const isSearching = query.trim().length > 0 || status !== 'all'
    const displayItems = isSearching ? filtered : items
    const displayTotal = isSearching ? filtered.length : totalElements
    const displayPageCount = isSearching ? Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)) : totalPages

    // Client-side pagination cho filtered results
    const clientStart = isSearching ? page * PAGE_SIZE : 0
    const pageItems = isSearching ? filtered.slice(clientStart, clientStart + PAGE_SIZE) : items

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
                                <span className="text-lambo-primary font-semibold">Quản lý Showroom:</span> Bạn chỉ xem được khách hàng và dealer thuộc showroom của bạn.
                            </p>
                        </div>
                    )}

                    <AdminCustomersToolbar
                        query={query}
                        onQueryChange={(v) => {
                            setQuery(v)
                            setPage(0)
                        }}
                        status={status}
                        onStatusChange={(v) => {
                            setStatus(v)
                            setPage(0)
                        }}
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
                                onDelete={isSuperAdmin && tab === 'customer' ? handleDelete : undefined}
                                isShowroomView={!isSuperAdmin}
                            />

                            <AdminCustomersTableFooter
                                page={page + 1}
                                pageCount={displayPageCount}
                                from={from}
                                to={to}
                                total={displayTotal}
                                onPageChange={(p) => setPage(p - 1)}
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
                message={`Xóa ${confirmDialog.customer?.code} - ${confirmDialog.customer?.name}? Thao tác này không thể hoàn tác.`}
                confirmText="Xác nhận xóa"
                cancelText="Hủy, giữ lại khách"
                variant="danger"
            />
        </>
    )
}
