import type { AdminModel } from '../types'
import { AdminModelsStatusBadge } from './AdminModelsStatusBadge'
import { AdminModelsQuickActions } from './AdminModelsQuickActions'
import { AdminModelsQuickEditPrice } from './AdminModelsQuickEditPrice'

const GRID = 'grid grid-cols-[200px_140px_100px_140px_140px_1fr] gap-6 px-4'

function TableHeader() {
    const cols = ['Mẫu xe / Dòng xe', 'Động cơ', 'Phiên bản', 'Giá', 'Trạng thái', 'Thao tác']
    return (
        <div
            className={`${GRID} h-12 items-center bg-lambo-tertiary font-barlow-text text-xs font-semibold uppercase tracking-wider text-lambo-primary`}
        >
            {cols.map((c) => (
                <span key={c}>{c}</span>
            ))}
        </div>
    )
}

interface ModelRowProps {
    model: AdminModel
    striped: boolean
    onDetail: (model: AdminModel) => void
    onDelete: (model: AdminModel) => void
}

function ModelRow({ model, striped, onDetail, onDelete }: ModelRowProps) {
    return (
        <div
            className={`${GRID} min-h-20 items-center border-t border-lambo-primary/60 py-3 font-barlow-text ${
                striped ? 'bg-lambo-tertiary' : 'bg-lambo-bold-black'
            }`}
        >
            <div>
                <p className="text-lg font-semibold uppercase text-lambo-secondary">{model.name}</p>
                <p className="mt-1 text-xs text-lambo-primary">{model.code}</p>
            </div>
            
            <span className="text-base text-lambo-secondary">{model.engine}</span>
            
            <span className="text-sm text-lambo-secondary">{model.version}</span>
            
            {/* Quick Edit Price */}
            <div>
                <AdminModelsQuickEditPrice model={model} />
            </div>
            
            {/* Status Badge + Quick Actions */}
            <div className="flex flex-col gap-2">
                <AdminModelsStatusBadge status={model.status} />
                <AdminModelsQuickActions model={model} />
            </div>
            
            {/* Action Buttons */}
            <div className="flex gap-3">
                <button
                    onClick={() => onDetail(model)}
                    className="h-10 w-[132px] bg-lambo-secondary text-sm font-bold uppercase tracking-wider text-lambo-bold-black transition-colors hover:bg-lambo-hover active:bg-lambo-pressed"
                >
                    Chi tiết
                </button>
                <button
                    onClick={() => onDelete(model)}
                    className="h-10 w-[88px] bg-lambo-secondary text-sm font-bold uppercase tracking-wider text-lambo-bold-black transition-colors hover:bg-lambo-hover active:bg-lambo-pressed"
                >
                    Xóa
                </button>
            </div>
        </div>
    )
}

interface AdminModelsTableProps {
    models: AdminModel[]
    onDetail: (model: AdminModel) => void
    onDelete: (model: AdminModel) => void
}

export function AdminModelsTable({ models, onDetail, onDelete }: AdminModelsTableProps) {
    return (
        <div className="overflow-x-auto border border-lambo-primary">
            <div className="min-w-[1024px]">
                <TableHeader />
                {models.length === 0 ? (
                    <div className="border-t border-lambo-primary/60 py-12 text-center font-barlow-text text-lambo-primary/70">
                        Không tìm thấy mẫu xe phù hợp.
                    </div>
                ) : (
                    models.map((m, i) => (
                        <ModelRow key={m.id} model={m} striped={i % 2 === 1} onDetail={onDetail} onDelete={onDelete} />
                    ))
                )}
            </div>
        </div>
    )
}
