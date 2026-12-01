import type { CustomerTabKey } from '../types'

interface Props {
    active: CustomerTabKey
    onChange: (tab: CustomerTabKey) => void
    counts: Record<'customer' | 'dealer', number>
}

export function AdminCustomersTabs({ active, onChange, counts }: Props) {
    const tabs: { key: CustomerTabKey; label: string }[] = [
        { key: 'customer', label: `Customer (${counts.customer})` },
        { key: 'dealer', label: `Dealer (${counts.dealer})` },
        { key: 'activity', label: 'Hoạt động gần đây' },
    ]

    return (
        <div role="tablist" className="flex font-barlow-text">
            {tabs.map((tab) => {
                const isActive = tab.key === active
                return (
                    <button
                        key={tab.key}
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => onChange(tab.key)}
                        className={`h-14 flex-1 border-b-2 text-sm font-semibold uppercase tracking-wider transition-colors ${
                            isActive
                                ? 'border-lambo-primary text-lambo-primary'
                                : 'border-lambo-secondary/40 text-lambo-secondary/40 hover:text-lambo-secondary'
                        }`}
                    >
                        {tab.label}
                    </button>
                )
            })}
        </div>
    )
}
