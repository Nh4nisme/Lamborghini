import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ScrollToTop } from '../../../../components/feedback'
import { AdminError, AdminLoading } from '../../../../features/profile/admin/components/AdminQueryState'
import {
    AdminModelDeleteDialog,
    AdminModelDetailHeader,
    AdminModelEditDialog,
    AdminModelParts,
    AdminModelSpecs,
    useAdminModelDetail,
} from '../../../../features/profile/admin/models'

export default function AdminModelDetailPage() {
    const navigate = useNavigate()
    const { maXe = '' } = useParams()
    const { data, isLoading, error } = useAdminModelDetail(Number(maXe))
    const [confirmDelete, setConfirmDelete] = useState(false)
    const [editing, setEditing] = useState(false)
    const [notice, setNotice] = useState<string | null>(null)

    return (
        <>
            <ScrollToTop />
            <div className="min-h-screen bg-lambo-bold-black px-4 py-8 md:px-8">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-10">
                    {isLoading && <AdminLoading label="Đang tải chi tiết xe" />}
                    {!isLoading && !data && <AdminError message={error?.message ?? 'Mã xe không hợp lệ.'} />}
                    {data && (
                        <>
                            <AdminModelDetailHeader
                                model={data}
                                onEdit={() => {
                                    setNotice(null)
                                    setEditing(true)
                                }}
                                onDelete={() => setConfirmDelete(true)}
                            />
                            {notice && (
                                <p role="status" className="border border-emerald-800 bg-emerald-950/40 p-3 font-barlow-body text-sm text-emerald-300">
                                    {notice}
                                </p>
                            )}
                            <AdminModelSpecs model={data} />
                            <AdminModelParts parts={data.danhSachPhuTung} />
                            <AdminModelEditDialog
                                model={data}
                                open={editing}
                                onClose={() => setEditing(false)}
                                onSaved={() => {
                                    setEditing(false)
                                    setNotice('Đã cập nhật thông tin xe.')
                                }}
                            />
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
