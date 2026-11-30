import type { AdminModel } from '../types'

const GRID = 'grid grid-cols-[240px_160px_180px_140px_1fr] gap-6 px-4'

function TableHeader() {
    const cols = ['Mẫu xe', 'Mã xe', 'Động cơ', 'Tốc độ tối đa', 'Trạng thái']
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
    const isVisible = model.trangThai === 'HIEN_THI'

    return (
        <div
            className={`${GRID} min-h-20 items-center border-t border-lambo-primary/60 py-3 font-barlow-text ${
                striped ? 'bg-lambo-tertiary' : 'bg-lambo-bold-black'
            }`}
        >
            {/* Mẫu xe */}
            <div>
                <p className="text-lg font-semibold uppercase text-lambo-secondary">{model.mauXe}</p>
            </div>

            {/* Mã xe */}
            <div>
                <p className="text-sm font-mono text-lambo-primary">{model.maXe}</p>
            </div>

            {/* Động cơ */}
            <div>
                <span className="text-base text-lambo-secondary">{model.dongCo}</span>
            </div>

            {/* Tốc độ tối đa */}
            <div>
                <span className="text-base text-lambo-secondary">{model.tocDoToiDa} km/h</span>
            </div>

            {/* Trạng thái */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    {/* Status Badge */}
                    <span
                        className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-barlow-text text-xs font-medium tracking-wide ${
                            isVisible
                                ? 'border-green-500 bg-green-500/10 text-green-500'
                                : 'border-yellow-500 bg-yellow-500/10 text-yellow-500'
                        }`}
                    >
                        <span className="h-2 w-2 rounded-full bg-current"></span>
                        {isVisible ? 'Hiển thị' : 'Bản nháp'}
                    </span>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                    <button
                        onClick={() => onDetail(model)}
                        className="h-9 px-4 bg-lambo-secondary text-xs font-bold uppercase tracking-wider text-lambo-bold-black transition-colors hover:bg-lambo-hover active:bg-lambo-pressed"
                    >
                        Chi tiết
                    </button>
                    <button
                        onClick={() => onDelete(model)}
                        className="h-9 px-3 bg-red-600 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-red-700 active:bg-red-800"
                    >
                        Xóa
                    </button>
                </div>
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
                        <ModelRow key={m.maXe} model={m} striped={i % 2 === 1} onDetail={onDetail} onDelete={onDelete} />
                    ))
                )}
            </div>
        </div>
    )
}
