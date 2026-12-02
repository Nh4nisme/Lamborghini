import { ArrowLeft, Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Eyebrow } from '../../../../../components/ui/Eyebrow'
import { SectionHeading } from '../../../../../components/ui/SectionHeading'
import type { AdminModelDetail } from '../types'
import { AdminModelsStatusBadge } from './AdminModelsStatusBadge'

interface AdminModelDetailHeaderProps {
    model: AdminModelDetail
    onEdit: () => void
    onDelete: () => void
}

export function AdminModelDetailHeader({ model, onEdit, onDelete }: AdminModelDetailHeaderProps) {
    return (
        <header>
            <Link
                to="/my-space/admin/models"
                className="mb-6 inline-flex items-center gap-2 font-barlow text-xs font-semibold uppercase tracking-[0.12em] text-lambo-primary transition-colors hover:text-lambo-hover focus:outline-none focus-visible:ring-1 focus-visible:ring-lambo-hover"
            >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Danh mục xe
            </Link>
            <Eyebrow className="mb-2">Admin / Khu vực riêng</Eyebrow>
            <SectionHeading as="h1">{model.tenPhienBan}</SectionHeading>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-4">
                    <AdminModelsStatusBadge status={model.trangThai} />
                    <span className="font-barlow text-xs font-semibold uppercase tracking-[0.08em] text-lambo-primary">
                        {model.maHienThi}
                        {model.tenDongXe && ` / ${model.tenDongXe}`}
                    </span>
                </div>
                <div className="flex flex-wrap gap-3">
                    <button
                        type="button"
                        onClick={onEdit}
                        className="inline-flex h-10 items-center gap-2 bg-lambo-secondary px-5 font-barlow text-xs font-bold uppercase tracking-[0.18em] text-lambo-bold-black transition-colors hover:bg-lambo-hover active:bg-lambo-pressed focus:outline-none focus:ring-1 focus:ring-lambo-hover"
                    >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                        Sửa thông tin
                    </button>
                    <button
                        type="button"
                        onClick={onDelete}
                        className="inline-flex h-10 items-center gap-2 bg-red-600 px-5 font-barlow text-xs font-bold uppercase tracking-[0.18em] text-white transition-colors hover:bg-red-700 active:bg-red-800 focus:outline-none focus:ring-1 focus:ring-red-300"
                    >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        Xóa xe
                    </button>
                </div>
            </div>
        </header>
    )
}
