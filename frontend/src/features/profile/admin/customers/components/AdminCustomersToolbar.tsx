import { Search } from 'lucide-react'

interface Props {
    query: string
    onQueryChange: (value: string) => void
    onFilter: () => void
}

export function AdminCustomersToolbar({ query, onQueryChange, onFilter }: Props) {
    return (
        <div className="flex flex-col gap-4 font-barlow-text md:flex-row md:items-center">
            <label className="flex h-12 flex-1 items-center border border-lambo-primary bg-lambo-tertiary px-4 focus-within:border-lambo-hover">
                <input
                    value={query}
                    onChange={(e) => onQueryChange(e.target.value)}
                    placeholder="Tìm tên, email hoặc mã tài khoản"
                    className="w-full bg-transparent text-sm text-lambo-secondary placeholder:text-lambo-secondary/70 focus:outline-none"
                />
                <Search className="h-5 w-5 text-lambo-primary" />
            </label>
            <button
                onClick={onFilter}
                className="h-10 bg-lambo-secondary px-6 text-sm font-bold uppercase tracking-wider text-lambo-bold-black transition-colors hover:bg-lambo-hover active:bg-lambo-pressed md:w-80"
            >
                Bộ lọc tài khoản
            </button>
        </div>
    )
}
