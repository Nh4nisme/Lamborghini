import type { AppointmentTabKey } from '../types'

interface Props {
    active: AppointmentTabKey
    onChange: (tab: AppointmentTabKey) => void
    counts: Record<AppointmentTabKey, number>
}

const tabs: Array<{ key: AppointmentTabKey; label: string }> = [
    { key: 'all', label: 'TẤT CẢ' },
    { key: 'unassigned', label: 'CHƯA PHÂN CÔNG' },
    { key: 'pending', label: 'CHỜ XÁC NHẬN' },
]

export function AdminAppointmentsTabs({ active, onChange, counts }: Props) {
    return (
        <div className="grid grid-cols-3 border-b-4 border-lambo-tertiary" role="tablist" aria-label="Trạng thái yêu cầu">
            {tabs.map((tab) => (
                <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active === tab.key}
                    onClick={() => onChange(tab.key)}
                    className={`relative min-h-14 px-1 text-xs font-semibold tracking-[0.04em] transition-colors sm:text-sm ${
                        active === tab.key
                            ? 'text-lambo-primary after:absolute after:-bottom-1 after:left-0 after:h-1 after:w-full after:bg-lambo-primary'
                            : 'text-lambo-secondary hover:text-lambo-hover'
                    }`}
                >
                    {tab.label} ({counts[tab.key]})
                </button>
            ))}
        </div>
    )
}
