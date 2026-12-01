import { useState } from 'react'
import { Search } from 'lucide-react'

interface Props {
    query: string
    onQueryChange: (value: string) => void
    showroom: string
    onShowroomChange: (value: string) => void
    showroomOptions: Array<{ value: string; label: string }>
}

const buttonClass =
    'h-10 bg-lambo-secondary px-5 text-sm font-semibold tracking-[0.04em] text-lambo-bold-black transition-colors hover:bg-lambo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lambo-primary'

export function AdminAppointmentsToolbar({ query, onQueryChange, showroom, onShowroomChange, showroomOptions }: Props) {
    const [open, setOpen] = useState(false)

    return (
        <div className="relative grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(220px,320px)] sm:gap-6">
            <label className="flex h-12 items-center border border-lambo-pressed bg-lambo-tertiary px-4 focus-within:border-lambo-hover">
                <span className="sr-only">Tìm kiếm yêu cầu</span>
                <input
                    value={query}
                    onChange={(event) => onQueryChange(event.target.value)}
                    placeholder="Tìm mã yêu cầu, khách hàng, mẫu xe"
                    className="min-w-0 flex-1 bg-transparent text-sm text-lambo-secondary outline-none placeholder:text-lambo-hover"
                />
                <Search size={19} className="text-lambo-primary" aria-hidden="true" />
            </label>
            <div className="relative">
                <button
                    type="button"
                    className={`${buttonClass} w-full`}
                    aria-expanded={open}
                    onClick={() => setOpen(!open)}
                >
                    BỘ LỌC / SHOWROOM
                </button>
                {open && (
                    <div className="absolute right-0 top-12 z-10 w-full border border-lambo-pressed bg-lambo-tertiary p-4 shadow-xl">
                        <label htmlFor="showroom" className="mb-2 block text-xs font-semibold tracking-[0.08em] text-lambo-hover">
                            SHOWROOM
                        </label>
                        <select
                            id="showroom"
                            value={showroom}
                            onChange={(event) => {
                                onShowroomChange(event.target.value)
                                setOpen(false)
                            }}
                            className="w-full border border-lambo-pressed bg-lambo-bold-black p-2 text-sm text-lambo-secondary outline-none"
                        >
                            {showroomOptions.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
            </div>
        </div>
    )
}
