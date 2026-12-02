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
    useAdminDealerById,
    useUpdateAdminCustomer,
    useDeleteAdminCustomer,
} from '../../../../features/profile/admin/customers/hooks'
import { useToast } from '../../../../contexts/ToastContext'

export default function AdminDealerDetailPage() {
    const { id = '' } = useParams()
    const navigate = useNavigate()
    const toast = useToast()
    const { data: dealer, isLoading, isError, error } = useAdminDealerById(id)
    const { mutate: updateDealer, isPending: isUpdating } = useUpdateAdminCustomer()
    const { mutate: deleteDealer } = useDeleteAdminCustomer()

    const [confirmDialog, setConfirmDialog] = useState(false)

    const handleUpdate = (data: { hoTen: string; email: string; sdt: string; maQuocGia: string }) => {
        updateDealer(
            { maKH: parseInt(id), data },
            {
                onSuccess: () => {
                    toast.success('Cập nhật thông tin dealer thành công!')
                },
                onError: (err) => {
                    toast.error('Cập nhật thất bại: ' + err.message)
                },
            }
        )
    }

    const handleDelete = () => {
        setConfirmDialog(true)
    }

    const confirmDelete = () => {
        if (!dealer) return

        deleteDealer(parseInt(dealer.id), {
            onSuccess: () => {
                toast.success('Đã xóa tài khoản dealer thành công!')
                navigate('/my-space/admin/customers')
            },
            onError: (err) => {
                toast.error('Xóa thất bại: ' + err.message)
            },
        })
    }

    const handleBack = () => {
        navigate('/my-space/admin/customers')
    }

    return (
        <>
            <ScrollToTop />
            <main className="min-h-screen bg-lambo-bold-black px-4 pb-8 pt-8 font-barlow-text sm:px-8">
                <div className="mx-auto max-w-[1024px]">
                    <button
                        onClick={handleBack}
                        className="mb-6 flex items-center gap-2 text-sm font-medium text-lambo-hover transition-colors hover:text-lambo-primary"
                    >
                        <ArrowLeft size={16} />
                        Quay lại danh sách
                    </button>

                    {isLoading && (
                        <div className="flex items-center justify-center py-20">
                            <div className="h-12 w-12 animate-spin rounded-full border-4 border-lambo-primary border-t-transparent"></div>
                        </div>
                    )}

                    {isError && (
                        <div className="rounded border border-red-500 bg-red-500/10 px-6 py-4 text-center">
                            <p className="font-semibold text-red-500">Lỗi khi tải dữ liệu</p>
                            <p className="mt-2 text-sm text-red-400">{error?.message || 'Vui lòng thử lại sau'}</p>
                            <button
                                onClick={handleBack}
                                className="mt-4 rounded bg-lambo-primary px-4 py-2 text-sm font-semibold text-lambo-bold-black hover:bg-lambo-hover"
                            >
                                Quay lại danh sách
                            </button>
                        </div>
                    )}

                    {!isLoading && !isError && dealer && (
                        <>
                            <CustomerDetailHeader />
                            <CustomerDetailForm
                                customer={dealer}
                                onDelete={handleDelete}
                                onUpdate={handleUpdate}
                                isUpdating={isUpdating}
                            />
                            <CustomerDetailFooter />
                        </>
                    )}
                </div>
            </main>

            <ConfirmDialog
                open={confirmDialog}
                title="Xác nhận xóa tài khoản"
                message={`Bạn có chắc muốn xóa tài khoản ${dealer?.name}? Hành động này không thể hoàn tác.`}
                confirmText="Xóa"
                cancelText="Hủy"
                variant="danger"
                onConfirm={confirmDelete}
                onCancel={() => setConfirmDialog(false)}
            />
        </>
    )
}
