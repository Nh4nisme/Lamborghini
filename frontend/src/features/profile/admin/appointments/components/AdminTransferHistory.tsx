import { formatDate, type LichSuDieuChuyen, type TrangThaiDieuChuyen } from '../types'

const STATUS_LABEL: Record<TrangThaiDieuChuyen, string> = {
    CHO_XU_LY: 'Chờ xử lý',
    DA_DIEU_CHUYEN: 'Đã điều chuyển',
    TU_CHOI: 'Từ chối',
}

export function AdminTransferHistory({ history }: { history: LichSuDieuChuyen[] }) {
    return (
        <section aria-labelledby="admin-transfer-history" className="border border-lambo-pressed bg-lambo-tertiary p-6">
            <h2 id="admin-transfer-history" className="font-barlow-condensed text-4xl font-semibold uppercase leading-10 text-lambo-secondary">
                Lịch sử điều chuyển
            </h2>

            {history.length === 0 ? (
                <p className="mt-6 font-barlow-body text-base text-lambo-primary/70">Yêu cầu này chưa từng được điều chuyển.</p>
            ) : (
                <ol className="mt-6 flex flex-col gap-6">
                    {history.map((item, i) => (
                        <li key={`${item.maYeuCauDieuChuyen}-${i}`} className="border-l-2 border-lambo-primary pl-4">
                            <p className="font-barlow text-xs font-semibold uppercase tracking-[0.12em] text-lambo-primary">
                                {STATUS_LABEL[item.trangThai]}
                                {item.ngayDieuChuyen && ` · ${formatDate(item.ngayDieuChuyen)}`}
                            </p>
                            <p className="mt-1 font-barlow text-lg font-semibold uppercase text-lambo-secondary">
                                {item.dealerCu} → {item.dealerMoi ?? 'Chưa có Dealer mới'}
                            </p>
                            <p className="mt-1 font-barlow-body text-sm leading-5 text-lambo-hover">Lý do ban đầu: {item.noiDungDieuChuyen}</p>
                            {item.adminXuLy && (
                                <p className="mt-1 font-barlow-body text-sm leading-5 text-lambo-hover">
                                    {item.adminXuLy} xử lý: {item.lyDoAdmin}
                                </p>
                            )}
                        </li>
                    ))}
                </ol>
            )}
        </section>
    )
}
