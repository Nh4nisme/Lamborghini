import type { AdminPhuTung } from '../types'

export function AdminModelParts({ parts }: { parts: AdminPhuTung[] }) {
    return (
        <section aria-labelledby="admin-model-parts" className="border border-lambo-pressed bg-lambo-tertiary p-6">
            <h2 id="admin-model-parts" className="font-barlow-condensed text-4xl font-semibold uppercase leading-10 text-lambo-secondary">
                Phụ tùng cơ bản
            </h2>
            {parts.length === 0 ? (
                <p className="mt-6 font-barlow-body text-base text-lambo-primary/70">Xe này chưa có phụ tùng cơ bản.</p>
            ) : (
                <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                    {parts.map((p) => (
                        <li key={p.maPhuTung} className="border-l-2 border-lambo-primary pl-4">
                            <p className="font-barlow text-lg font-semibold uppercase text-lambo-secondary">{p.tenPhuTung}</p>
                            {p.moTa && <p className="mt-1 font-barlow-body text-sm leading-5 text-lambo-hover">{p.moTa}</p>}
                        </li>
                    ))}
                </ul>
            )}
        </section>
    )
}
