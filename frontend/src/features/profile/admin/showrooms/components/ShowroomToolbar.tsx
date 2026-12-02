import { Search } from 'lucide-react'

export function ShowroomToolbar({ query, onQueryChange }: { query: string; onQueryChange: (value: string) => void }) {
  return (
    <div className="flex">
      <label className="flex h-12 flex-1 items-center border border-lambo-primary bg-lambo-tertiary px-4 focus-within:border-lambo-hover">
        <span className="sr-only">Tìm showroom</span>
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Tìm showroom theo tên hoặc thành phố"
          className="min-w-0 flex-1 bg-transparent text-sm text-lambo-secondary outline-none placeholder:text-lambo-hover"
        />
        <Search size={18} aria-hidden="true" className="text-lambo-primary" />
      </label>
    </div>
  )
}
