import { useMemo, useState } from 'react'
import { ScrollToTop } from '../../../../components/feedback'
import {
    INITIAL_MODELS,
    PAGE_SIZE,
    type AdminModel,
    type TabKey,
    AdminModelsHeader,
    AdminModelsToolbar,
    AdminModelsStatusTabs,
    AdminModelsTable,
    AdminModelsTableFooter,
} from '../../../../features/profile/admin/models'

export default function AdminModelsPage() {
    const [models, setModels] = useState<AdminModel[]>(INITIAL_MODELS)
    const [query, setQuery] = useState('')
    const [tab, setTab] = useState<TabKey>('all')
    const [page, setPage] = useState(1)

    const counts = useMemo<Record<TabKey, number>>(
        () => ({
            all: models.length,
            visible: models.filter((m) => m.status === 'visible').length,
            draft: models.filter((m) => m.status === 'draft').length,
        }),
        [models],
    )

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        return models.filter(
            (m) =>
                (tab === 'all' || m.status === tab) &&
                (!q || [m.name, m.code, m.engine].some((v) => v.toLowerCase().includes(q))),
        )
    }, [models, query, tab])

    const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
    const currentPage = Math.min(page, pageCount)
    const start = (currentPage - 1) * PAGE_SIZE
    const pageItems = filtered.slice(start, start + PAGE_SIZE)

    const handleDelete = (model: AdminModel) => {
        if (window.confirm(`Xóa mẫu xe ${model.name}?`)) {
            setModels((prev) => prev.filter((m) => m.id !== model.id))
        }
    }

    return (
        <>
            <ScrollToTop />
            <div className="min-h-screen bg-lambo-bold-black px-4 py-8 md:px-8">
                <div className="mx-auto flex max-w-[1024px] flex-col gap-12">
                    <AdminModelsHeader />
                    <AdminModelsToolbar
                        query={query}
                        onQueryChange={(v) => {
                            setQuery(v)
                            setPage(1)
                        }}
                        onConfigure={() => undefined}
                        onAdd={() => undefined}
                    />
                    <AdminModelsStatusTabs
                        active={tab}
                        counts={counts}
                        onChange={(t) => {
                            setTab(t)
                            setPage(1)
                        }}
                    />
                    <AdminModelsTable models={pageItems} onDetail={() => undefined} onDelete={handleDelete} />
                    <AdminModelsTableFooter
                        page={currentPage}
                        pageCount={pageCount}
                        from={filtered.length ? start + 1 : 0}
                        to={start + pageItems.length}
                        total={filtered.length}
                        onPageChange={setPage}
                    />
                </div>
            </div>
        </>
    )
}
