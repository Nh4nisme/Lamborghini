import type { AdminModelDetail } from '../types'

// giaToc lưu theo phần mười giây (25 = 2,5 s), giống trang model detail.
const rows = (m: AdminModelDetail): [string, string | null][] => [
    ['Giá khởi điểm', `${m.giaKhoiDiem.toLocaleString('vi-VN')} ₫`],
    ['Động cơ', m.dongCo],
    ['Công suất', `${m.congSuat} CV`],
    ['Tốc độ tối đa', `${m.tocDoToiDa} km/h`],
    ['Tăng tốc 0-100 km/h', m.giaToc != null ? `${(m.giaToc / 10).toFixed(1)} giây` : null],
    ['Tốc độ động cơ tối đa', m.tocDoDongCo != null ? `${m.tocDoDongCo.toLocaleString('vi-VN')} vòng/phút` : null],
    ['Dung tích', m.phanKhoi != null ? `${m.phanKhoi.toLocaleString('vi-VN')} cm³` : null],
]

export function AdminModelSpecs({ model }: { model: AdminModelDetail }) {
    return (
        <section aria-labelledby="admin-model-specs" className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <div className="flex min-h-64 items-center justify-center border border-lambo-pressed bg-lambo-tertiary">
                {model.hinhAnh ? (
                    <img src={model.hinhAnh} alt={model.tenPhienBan} loading="lazy" className="h-full w-full object-cover" />
                ) : (
                    <p className="font-barlow-body text-sm text-lambo-primary/70">Chưa có hình ảnh</p>
                )}
            </div>

            <div className="border border-lambo-pressed bg-lambo-tertiary p-6">
                <h2 id="admin-model-specs" className="font-barlow-condensed text-4xl font-semibold uppercase leading-10 text-lambo-secondary">
                    Thông số
                </h2>
                <dl className="mt-6 flex flex-col gap-4">
                    {rows(model).map(([label, value]) => (
                        <div key={label} className="grid grid-cols-1 gap-1 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-6">
                            <dt className="font-barlow text-xs font-semibold uppercase tracking-[0.12em] text-lambo-primary">{label}</dt>
                            <dd className="font-barlow text-base leading-6 text-lambo-secondary">{value ?? 'Chưa cập nhật'}</dd>
                        </div>
                    ))}
                </dl>
                {model.moTa && <p className="mt-6 border-t border-lambo-pressed pt-6 font-barlow-body text-base leading-6 text-lambo-hover">{model.moTa}</p>}
            </div>
        </section>
    )
}
