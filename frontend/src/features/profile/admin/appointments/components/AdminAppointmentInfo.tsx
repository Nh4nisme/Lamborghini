import { formatDateTime, LOAI_LICH_HEN, type AdminAppointmentDetail } from '../types'

export function AdminAppointmentInfo({ detail }: { detail: AdminAppointmentDetail }) {
    const rows: [string, string | null][] = [
        ['Khách hàng', detail.hoTenLienHe],
        ['Liên hệ', `${detail.sdtLienHe} · ${detail.emailLienHe}`],
        ['Loại yêu cầu', LOAI_LICH_HEN[detail.loaiLichHen] ?? detail.loaiLichHen],
        ['Xe quan tâm', detail.tenXe],
        ['Thời gian hẹn', formatDateTime(detail.thoiGianHen)],
        ['Showroom', detail.tenShowroom],
        ['Ghi chú của khách', detail.ghiChu],
        ['Lý do từ chối', detail.lyDoTuChoi],
    ]

    return (
        <section aria-labelledby="admin-appointment-info" className="border border-lambo-pressed bg-lambo-tertiary p-6">
            <h2 id="admin-appointment-info" className="font-barlow-condensed text-4xl font-semibold uppercase leading-10 text-lambo-secondary">
                Thông tin yêu cầu
            </h2>
            <dl className="mt-8 flex flex-col gap-5">
                {rows
                    .filter(([, value]) => value)
                    .map(([label, value]) => (
                        <div key={label} className="grid grid-cols-1 gap-1 sm:grid-cols-[176px_minmax(0,1fr)] sm:gap-6">
                            <dt className="font-barlow text-xs font-semibold uppercase tracking-[0.12em] text-lambo-primary">{label}</dt>
                            <dd className="font-barlow text-base leading-6 text-lambo-secondary">{value}</dd>
                        </div>
                    ))}
            </dl>
        </section>
    )
}
