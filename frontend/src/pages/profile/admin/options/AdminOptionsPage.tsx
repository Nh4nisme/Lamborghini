import { ArrowLeft, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ScrollToTop } from '../../../../components/feedback'
import { Button } from '../../../../components/ui/Button'
import { Eyebrow } from '../../../../components/ui/Eyebrow'
import { SectionHeading } from '../../../../components/ui/SectionHeading'
import { AdminError, AdminLoading } from '../../../../features/profile/admin/components/AdminQueryState'
import { AdminModelsTableFooter, useAdminModels } from '../../../../features/profile/admin/models'
import { AdminOptionDeleteDialog } from '../../../../features/profile/admin/options/components/AdminOptionDeleteDialog'
import { AdminOptionFormDialog } from '../../../../features/profile/admin/options/components/AdminOptionFormDialog'
import { AdminOptionGroupTabs, type GroupFilter } from '../../../../features/profile/admin/options/components/AdminOptionGroupTabs'
import { AdminOptionsTable } from '../../../../features/profile/admin/options/components/AdminOptionsTable'
import { useAdminOptions } from '../../../../features/profile/admin/options/hooks'
import type { AdminOption } from '../../../../features/profile/admin/options/types'
import { usePagination } from '../../../../features/profile/admin/usePagination'

export default function AdminOptionsPage() {
    const { data, isLoading, error } = useAdminOptions()
    const { data: cars = [], isError: carsError } = useAdminModels()
    const [group, setGroup] = useState<GroupFilter>('ALL')
    const [editing, setEditing] = useState<AdminOption | 'new' | null>(null)
    const [deleting, setDeleting] = useState<AdminOption | null>(null)
    const [notice, setNotice] = useState<string | null>(null)

    const visible = data?.filter((o) => group === 'ALL' || o.nhomTuyChon === group) ?? []
    const { pageItems, resetPage, footer } = usePagination(visible)

    return (
        <>
            <ScrollToTop />
            <div className="min-h-screen bg-lambo-bold-black px-4 py-8 md:px-8">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
                    <header>
                        <Link
                            to="/my-space/admin/models"
                            className="mb-6 inline-flex items-center gap-2 font-barlow text-xs font-semibold uppercase tracking-[0.12em] text-lambo-primary transition-colors hover:text-lambo-hover focus:outline-none focus-visible:ring-1 focus-visible:ring-lambo-hover"
                        >
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                            Danh mục xe
                        </Link>
                        <Eyebrow className="mb-2">Admin / Khu vực riêng</Eyebrow>
                        <SectionHeading as="h1">Tùy chọn cấu hình</SectionHeading>
                        <p className="mt-3 text-base leading-6 text-lambo-hover">Màu sơn, mâm, nội thất, phanh, gói và lốp mà khách chọn khi cấu hình xe.</p>
                    </header>

                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        {data && (
                            <AdminOptionGroupTabs
                                active={group}
                                options={data}
                                onChange={(g) => {
                                    setGroup(g)
                                    resetPage()
                                }}
                            />
                        )}
                        <Button
                            icon={<Plus className="h-4 w-4" />}
                            iconPosition="left"
                            className="justify-center"
                            onClick={() => {
                                setNotice(null)
                                setEditing('new')
                            }}
                        >
                            Thêm tùy chọn
                        </Button>
                    </div>

                    {notice && (
                        <p role="status" className="border border-emerald-800 bg-emerald-950/40 p-3 font-barlow-body text-sm text-emerald-300">
                            {notice}
                        </p>
                    )}
                    {isLoading && <AdminLoading label="Đang tải danh sách tùy chọn" />}
                    {error && <AdminError message={error.message} />}
                    {data && visible.length === 0 && (
                        <p role="status" className="border border-lambo-pressed bg-lambo-tertiary p-6 font-barlow-body text-lambo-primary/80">
                            Chưa có tùy chọn nào trong nhóm này.
                        </p>
                    )}
                    {visible.length > 0 && (
                        <>
                            <AdminOptionsTable
                                options={pageItems}
                                onEdit={(o) => {
                                    setNotice(null)
                                    setEditing(o)
                                }}
                                onDelete={(o) => {
                                    setNotice(null)
                                    setDeleting(o)
                                }}
                            />
                            <AdminModelsTableFooter {...footer} unit="tùy chọn" />
                        </>
                    )}
                </div>
            </div>

            <AdminOptionFormDialog
                editing={editing}
                defaultNhom={group === 'ALL' ? 1 : group}
                cars={cars}
                carsError={carsError}
                onClose={() => setEditing(null)}
            />
            <AdminOptionDeleteDialog
                target={deleting}
                onClose={() => setDeleting(null)}
                onDone={(result) => {
                    setDeleting(null)
                    setNotice(result.message)
                }}
            />
        </>
    )
}
