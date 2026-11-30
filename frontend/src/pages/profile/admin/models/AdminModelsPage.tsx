import { useMemo, useState } from 'react'
import { ScrollToTop } from '../../../../components/feedback'
import {
    PAGE_SIZE,
    type AdminModel,
    type TabKey,
    AdminModelsHeader,
    AdminModelsToolbar,
    AdminModelsStatusTabs,
    AdminModelsTable,
    AdminModelsTableFooter,
    useAdminModels,
    useDeleteAdminModel,
} from '../../../../features/profile/admin/models'

export default function AdminModelsPage() {
    const [query, setQuery] = useState('')
    const [tab, setTab] = useState<TabKey>('all')
    const [page, setPage] = useState(1)

    // Fetch data từ API
    const { data: models = [], isLoading, isError, error } = useAdminModels()
    const { mutate: deleteModel } = useDeleteAdminModel()

    const counts = useMemo<Record<TabKey, number>>(
        () => ({
            all: models.length,
            visible: models.filter((m) => m.trangThai === 'HIEN_THI').length,
            draft: models.filter((m) => m.trangThai === 'BAN_NHAP').length,
        }),
        [models],
    )

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        return models.filter(
            (m) =>
                (tab === 'all' ||
                    (tab === 'visible' && m.trangThai === 'HIEN_THI') ||
                    (tab === 'draft' && m.trangThai === 'BAN_NHAP')) &&
                (!q || [m.mauXe, m.maXe, m.dongCo].some((v) => v.toLowerCase().includes(q))),
        )
    }, [models, query, tab])

    const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
    const currentPage = Math.min(page, pageCount)
    const start = (currentPage - 1) * PAGE_SIZE
    const pageItems = filtered.slice(start, start + PAGE_SIZE)

    const handleDelete = (model: AdminModel) => {
        if (window.confirm(`Xóa mẫu xe ${model.mauXe}?`)) {
            deleteModel(model.maXe, {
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
                    <AdminModelsHeader />

                    <AdminModelsToolbar
                        query={query}
                        onQueryChange={(v) => {
                            setQuery(v)
                            setPage(1)
                        }}
                        onConfigure={() => alert('Tính năng đang phát triển')}
                        onAdd={() => alert('Tính năng đang phát triển')}
                    />

                    <AdminModelsStatusTabs
                        active={tab}
                        counts={counts}
                        onChange={(t) => {
                            setTab(t)
                            setPage(1)
                        }}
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
                            <AdminModelsTable
                                models={pageItems}
                                onDetail={() => alert('Tính năng đang phát triển')}
                                onDelete={handleDelete}
                            />

                            <AdminModelsTableFooter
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
