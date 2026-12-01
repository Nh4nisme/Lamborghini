import { NHOM_TUY_CHON, type AdminOption } from '../types'

export type GroupFilter = 'ALL' | number

export function AdminOptionGroupTabs({ active, options, onChange }: { active: GroupFilter; options: AdminOption[]; onChange: (g: GroupFilter) => void }) {
    const tabs: { key: GroupFilter; label: string; count: number }[] = [
        { key: 'ALL', label: 'Tất cả', count: options.length },
        ...NHOM_TUY_CHON.map((n) => ({ key: n.ma as GroupFilter, label: n.ten, count: options.filter((o) => o.nhomTuyChon === n.ma).length })),
    ]

    return (
        <div role="tablist" aria-label="Nhóm tùy chọn" className="flex flex-wrap gap-2 font-barlow-body">
            {tabs.map((t) => (
                <button
                    key={t.key}
                    type="button"
                    role="tab"
                    aria-selected={t.key === active}
                    onClick={() => onChange(t.key)}
                    className={`h-10 px-4 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-lambo-hover ${
                        t.key === active ? 'bg-lambo-primary text-lambo-bold-black' : 'bg-lambo-tertiary text-lambo-secondary hover:bg-lambo-pressed'
                    }`}
                >
                    {t.label} ({t.count})
                </button>
            ))}
        </div>
    )
}
