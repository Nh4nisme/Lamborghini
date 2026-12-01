import { Search } from 'lucide-react'

export function ShowroomToolbar({ query, onQueryChange, onAdd }: { query: string; onQueryChange: (value: string) => void; onAdd: () => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_320px] sm:gap-6">
      <label className="flex h-12 items-center border border-lambo-primary bg-lambo-tertiary px-4 focus-within:border-lambo-hover">
        <span className="sr-only">Tìm showroom</span>
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Tìm showroom theo tên hoặc thành phố"
          className="min-w-0 flex-1 bg-transparent text-sm text-lambo-secondary outline-none placeholder:text-lambo-hover"
        />
        <Search size={18} aria-hidden="true" className="text-lambo-primary" />
      </label>
      <button
        type="button"
        onClick={onAdd}
        className="h-10 self-center bg-lambo-primary px-5 text-sm font-semibold tracking-[0.04em] text-lambo-bold-black transition-colors hover:bg-lambo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lambo-primary"
      >
        THÊM SHOWROOM
      </button>
    </div>
  )
}
