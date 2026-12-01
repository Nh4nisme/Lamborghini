import { Search, Plus } from 'lucide-react'

export function AdminShowroomsToolbar({
  query,
  onQueryChange,
  onAdd,
}: {
  query: string
  onQueryChange: (value: string) => void
  onAdd: () => void
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative flex-1 max-w-md">
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Tìm showroom theo tên, mã hoặc thành phố..."
          className="w-full h-11 pl-11 pr-4 bg-lambo-tertiary border border-lambo-primary text-lambo-secondary text-sm placeholder:text-gray-500 focus:border-lambo-hover focus:outline-none transition-colors"
        />
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-lambo-primary" />
      </div>

      <button
        onClick={onAdd}
        className="inline-flex items-center gap-2 h-11 px-6 bg-lambo-primary text-lambo-bold-black text-sm font-semibold tracking-wide hover:bg-lambo-hover transition-colors focus:outline-none focus:ring-2 focus:ring-lambo-primary focus:ring-offset-2 focus:ring-offset-lambo-bold-black"
      >
        <Plus className="w-5 h-5" />
        THÊM SHOWROOM
      </button>
    </div>
  )
}
