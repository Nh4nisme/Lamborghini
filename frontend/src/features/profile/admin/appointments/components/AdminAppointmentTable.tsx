import { Link } from 'react-router-dom'
import { AppointmentStatusBadge } from '../../../user/appointment/components/AppointmentStatusBadge'
import { formatDateTime, LOAI_LICH_HEN, type AdminAppointmentListItem } from '../types'

const COLUMNS = ['Mã yêu cầu', 'Khách hàng', 'Loại / Xe', 'Showroom', 'Thời gian hẹn', 'Trạng thái', 'Dealer phụ trách', '']

const TH = 'px-4 py-3 text-left font-barlow-body text-xs font-semibold uppercase tracking-wider text-lambo-primary'
const TD = 'px-4 py-4 align-middle font-barlow-body text-base text-lambo-secondary'

export function AdminAppointmentTable({ items }: { items: AdminAppointmentListItem[] }) {
    return (
        <div className="overflow-x-auto border border-lambo-primary">
            <table className="w-full min-w-[1100px] border-collapse">
                <caption className="sr-only">Danh sách yêu cầu và lịch hẹn, sắp theo mã tăng dần</caption>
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
                    {items.map((a, i) => (
                        <tr key={a.maLichHen} className={`border-t border-lambo-primary/60 ${i % 2 === 1 ? 'bg-lambo-tertiary' : 'bg-lambo-bold-black'}`}>
                            <td className={`${TD} font-mono text-sm text-lambo-primary`}>{a.maYeuCau}</td>
                            <td className={TD}>{a.hoTenLienHe}</td>
                            <td className={TD}>
                                {a.tenXe}
                                <span className="block text-xs text-lambo-primary/70">{LOAI_LICH_HEN[a.loaiLichHen] ?? a.loaiLichHen}</span>
                            </td>
                            <td className={TD}>{a.tenShowroom}</td>
                            <td className={TD}>{formatDateTime(a.thoiGianHen)}</td>
                            <td className={TD}>
                                <AppointmentStatusBadge status={a.trangThai} />
                            </td>
                            <td className={TD}>{a.tenDealer ?? <span className="text-lambo-primary/70">Chưa có Dealer</span>}</td>
                            <td className={`${TD} text-right`}>
                                <Link
                                    to={`/my-space/admin/appointments/${a.maLichHen}`}
                                    aria-label={`Chi tiết và điều chuyển yêu cầu ${a.maYeuCau}`}
                                    className="inline-flex h-9 items-center bg-lambo-secondary px-4 font-barlow text-xs font-bold uppercase tracking-wider text-lambo-bold-black transition-colors hover:bg-lambo-hover active:bg-lambo-pressed focus:outline-none focus-visible:ring-1 focus-visible:ring-lambo-hover"
                                >
                                    Chi tiết
                                </Link>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
