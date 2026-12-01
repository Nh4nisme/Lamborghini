import type { AdminOption } from '../types'

const TH = 'px-4 py-3 text-left font-barlow-body text-xs font-semibold uppercase tracking-wider text-lambo-primary'
const TD = 'px-4 py-4 align-middle font-barlow-body text-base text-lambo-secondary'
const COLUMNS = ['Hình', 'Tùy chọn', 'Giá cộng thêm', 'Trạng thái', 'Xe áp dụng', 'Đang dùng', '']

interface AdminOptionsTableProps {
    options: AdminOption[]
    onEdit: (option: AdminOption) => void
    onDelete: (option: AdminOption) => void
}

export function AdminOptionsTable({ options, onEdit, onDelete }: AdminOptionsTableProps) {
    return (
        <div className="overflow-x-auto border border-lambo-primary">
            <table className="w-full min-w-[960px] border-collapse">
                <caption className="sr-only">Danh sách tùy chọn cấu hình</caption>
                <thead className="bg-lambo-tertiary">
                    <tr>
                        {COLUMNS.map((c, i) => (
                            <th key={i} scope="col" className={TH}>
                                {c || <span className="sr-only">Thao tác</span>}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {options.map((o, i) => {
                        const visible = o.trangThai === 'HIEN_THI'
                        return (
                            <tr key={o.maTuyChon} className={`border-t border-lambo-primary/60 ${i % 2 === 1 ? 'bg-lambo-tertiary' : 'bg-lambo-bold-black'}`}>
                                <td className={TD}>
                                    <img src={o.hinhAnh} alt="" loading="lazy" className="h-12 w-16 bg-lambo-tertiary object-cover" />
                                </td>
                                <td className={TD}>
                                    <span className="font-semibold uppercase">{o.tenTuyChon}</span>
                                    <span className="block text-xs text-lambo-primary/70">
                                        {o.tenNhomTuyChon}
                                        {o.thuocTinhPhu && ` · ${o.thuocTinhPhu}`}
                                    </span>
                                </td>
                                <td className={TD}>{o.giaCongThem.toLocaleString('vi-VN')} ₫</td>
                                <td className={TD}>
                                    <span
                                        className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium tracking-wide ${
                                            visible ? 'border-green-500 bg-green-500/10 text-green-500' : 'border-neutral-500 bg-neutral-500/10 text-neutral-400'
                                        }`}
                                    >
                                        <span className="h-2 w-2 rounded-full bg-current" aria-hidden="true" />
                                        {visible ? 'Hiển thị' : 'Ẩn'}
                                    </span>
                                </td>
                                <td className={TD}>{o.danhSachMaXe.length} xe</td>
                                <td className={TD}>{o.soCauHinhDangDung} cấu hình</td>
                                <td className={`${TD} whitespace-nowrap text-right`}>
                                    <button
                                        type="button"
                                        onClick={() => onEdit(o)}
                                        aria-label={`Sửa ${o.tenTuyChon}`}
                                        className="mr-2 h-9 bg-lambo-secondary px-4 font-barlow text-xs font-bold uppercase tracking-wider text-lambo-bold-black transition-colors hover:bg-lambo-hover active:bg-lambo-pressed focus:outline-none focus-visible:ring-1 focus-visible:ring-lambo-hover"
                                    >
                                        Sửa
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => onDelete(o)}
                                        aria-label={`Xóa ${o.tenTuyChon}`}
                                        className="h-9 bg-red-600 px-3 font-barlow text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-red-700 active:bg-red-800 focus:outline-none focus-visible:ring-1 focus-visible:ring-red-300"
                                    >
                                        Xóa
                                    </button>
                                </td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
    )
}
