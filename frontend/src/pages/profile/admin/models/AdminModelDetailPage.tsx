import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ScrollToTop } from '../../../../components/feedback'
import { AdminError, AdminLoading } from '../../../../features/profile/admin/components/AdminQueryState'
import {
    AdminModelDeleteDialog,
    AdminModelDetailHeader,
    AdminModelParts,
    AdminModelSpecs,
    useAdminModelDetail,
} from '../../../../features/profile/admin/models'

export default function AdminModelDetailPage() {
    const navigate = useNavigate()
    const { maXe = '' } = useParams()
    const { data, isLoading, error } = useAdminModelDetail(Number(maXe))
    const [confirmDelete, setConfirmDelete] = useState(false)

    return (
        <>
            <ScrollToTop />
            <div className="min-h-screen bg-lambo-bold-black px-4 py-8 md:px-8">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-10">
                    {isLoading && <AdminLoading label="Đang tải chi tiết xe" />}
                    {!isLoading && !data && <AdminError message={error?.message ?? 'Mã xe không hợp lệ.'} />}
                    {data && (
                        <>
                            <AdminModelDetailHeader model={data} onDelete={() => setConfirmDelete(true)} />
                            <AdminModelSpecs model={data} />
                            <AdminModelParts parts={data.danhSachPhuTung} />
                            <AdminModelDeleteDialog
                                target={confirmDelete ? { maXe: data.maXe, ten: data.tenPhienBan } : null}
                                onClose={() => setConfirmDelete(false)}
                                onDeleted={() => navigate('/my-space/admin/models')}
                            />
                        </>
                    )}
                </div>
            </div>
        </>
    )
}
