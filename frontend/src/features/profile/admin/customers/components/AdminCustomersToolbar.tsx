import { Search } from 'lucide-react'

interface Props {
    query: string
    onQueryChange: (value: string) => void
    status: string
    onStatusChange: (value: string) => void
}

export function AdminCustomersToolbar({ query, onQueryChange, status, onStatusChange }: Props) {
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
            <select
                value={status}
                onChange={(e) => onStatusChange(e.target.value)}
                className="h-12 border border-lambo-primary bg-lambo-tertiary px-4 text-sm text-lambo-secondary focus:border-lambo-hover focus:outline-none md:w-64"
            >
                <option value="all">Tất cả trạng thái</option>
                <option value="HOAT_DONG">Hoạt động</option>
                <option value="BI_KHOA">Bị khóa</option>
            </select>
        </div>
    )
}
