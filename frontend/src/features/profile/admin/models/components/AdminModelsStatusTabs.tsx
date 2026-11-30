import type { TabKey } from '../types'
import { TAB_LABELS } from '../data'

interface AdminModelsStatusTabsProps {
    active: TabKey
    counts: Record<TabKey, number>
    onChange: (tab: TabKey) => void
}

const TABS: { key: TabKey; label: string }[] = [
    { key: 'all', label: TAB_LABELS.all },
    { key: 'visible', label: TAB_LABELS.visible },
    { key: 'draft', label: TAB_LABELS.draft },
]

export function AdminModelsStatusTabs({ active, counts, onChange }: AdminModelsStatusTabsProps) {
    return (
        <div role="tablist" className="flex font-barlow-text">
            {TABS.map((tab) => {
                const isActive = tab.key === active
                return (
                    <button
                        key={tab.key}
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => onChange(tab.key)}
                        className={`h-14 flex-1 border-b-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
                            isActive
                                ? 'border-lambo-secondary text-lambo-secondary'
                                : 'border-lambo-tertiary text-lambo-primary/40 hover:text-lambo-primary'
                        }`}
                    >
                        {tab.label} ({counts[tab.key]})
                    </button>
                )
            })}
        </div>
    )
}
