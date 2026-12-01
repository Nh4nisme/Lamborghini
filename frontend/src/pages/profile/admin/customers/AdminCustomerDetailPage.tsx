import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { ScrollToTop, ConfirmDialog } from '../../../../components/feedback'
import {
    CustomerDetailHeader,
    CustomerDetailFooter,
    CustomerDetailForm,
} from '../../../../features/profile/admin/customers/components'
import {
    useAdminCustomerById,
    useUpdateAdminCustomer,
    useDeleteAdminCustomer,
} from '../../../../features/profile/admin/customers/hooks'
import { useToast } from '../../../../contexts/ToastContext'

export default function AdminCustomerDetailPage() {
    const { id = '' } = useParams()
    const navigate = useNavigate()
    const toast = useToast()
    const { data: customer, isLoading, isError, error } = useAdminCustomerById(id)
    const { mutate: updateCustomer, isPending: isUpdating } = useUpdateAdminCustomer()
    const { mutate: deleteCustomer } = useDeleteAdminCustomer()
    
    // Confirm dialog state
    const [confirmDialog, setConfirmDialog] = useState(false)

    const handleUpdate = (data: { hoTen: string; email: string; sdt: string; maQuocGia: string }) => {
        updateCustomer(
            { maKH: parseInt(id), data },
            {
                onSuccess: () => {
                    toast.success('Cập nhật thông tin customer thành công!')
                },
                onError: (error) => {
                    toast.error('Cập nhật thất bại: ' + error.message)
                },
            }
        )
    }

    const handleDelete = () => {
        setConfirmDialog(true)
    }
    
    const confirmDelete = () => {
        if (!customer) return
        
        deleteCustomer(parseInt(customer.id), {
            onSuccess: () => {
                toast.success('Đã xóa tài khoản customer thành công!')
                navigate('/my-space/admin/customers')
            },
            onError: (error) => {
                toast.error('Xóa thất bại: ' + error.message)
            },
        })
    }

    const handleBack = () => {
        navigate('/my-space/admin/customers')
    }

    return (
        <>
            <ScrollToTop />
            <main className="min-h-screen bg-lambo-bold-black px-4 pb-8 pt-8 font-barlow-text sm:px-8 lg:pl-[25.55%] lg:pr-12">
                <div className="mx-auto max-w-[1024px]">
                    {/* Back Button */}
                    <button
                        onClick={handleBack}
                        className="mb-6 flex items-center gap-2 text-sm font-medium text-lambo-hover transition-colors hover:text-lambo-primary"
                    >
                        <ArrowLeft size={16} />
                        Quay lại danh sách
                    </button>

                    {/* Loading State */}
                    {isLoading && (
                        <div className="flex items-center justify-center py-20">
                            <div className="h-12 w-12 animate-spin rounded-full border-4 border-lambo-primary border-t-transparent"></div>
                        </div>
                    )}

                    {/* Error State */}
                    {isError && (
                        <div className="rounded border border-red-500 bg-red-500/10 px-6 py-4 text-center">
                            <p className="font-semibold text-red-500">Lỗi khi tải dữ liệu</p>
                            <p className="mt-2 text-sm text-red-400">{error?.message || 'Vui lòng thử lại sau'}</p>
                            <button
                                onClick={handleBack}
                                className="mt-4 h-10 bg-lambo-secondary px-5 text-sm font-semibold tracking-[0.04em] text-lambo-bold-black transition-colors hover:bg-lambo-hover"
                            >
                                QUAY LẠI
                            </button>
                        </div>
                    )}

                    {/* Content */}
                    {customer && (
                        <>
                            <CustomerDetailHeader />
                            <div className="mt-[46px]">
                                <CustomerDetailForm 
                                    customer={customer} 
                                    onDelete={handleDelete}
                                    onUpdate={handleUpdate}
                                    isUpdating={isUpdating}
                                />
                            </div>
                            <CustomerDetailFooter />
                        </>
                    )}
                </div>
            </main>
            
            {/* Confirm Delete Dialog */}
            {customer && (
                <ConfirmDialog
                    isOpen={confirmDialog}
                    onClose={() => setConfirmDialog(false)}
                    onConfirm={confirmDelete}
                    title={`Xóa tài khoản ${customer.name}?`}
                    message={`Xóa ${customer.code} - ${customer.name}? Thao tác này không thể hoàn tác.`}
                    confirmText="Xác nhận xóa"
                    cancelText="Hủy, giữ lại khách"
                    variant="danger"
                />
            )}
        </>
    )
}
