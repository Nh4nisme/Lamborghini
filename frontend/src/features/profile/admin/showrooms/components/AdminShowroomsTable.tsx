import { Edit2, MapPin } from 'lucide-react'
import type { AdminShowroom } from '../types'

export function AdminShowroomsTable({
  showrooms,
  onEdit,
}: {
  showrooms: AdminShowroom[]
  onEdit: (showroom: AdminShowroom) => void
}) {
  if (showrooms.length === 0) {
    return (
      <div className="border border-lambo-pressed bg-lambo-tertiary px-6 py-20 text-center">
        <MapPin className="mx-auto w-12 h-12 text-lambo-primary/40 mb-4" />
        <p className="text-lambo-secondary text-lg font-semibold">Không tìm thấy showroom</p>
        <p className="text-gray-400 text-sm mt-2">Thử tìm kiếm với từ khóa khác</p>
      </div>
    )
  }

  return (
    <div className="border border-lambo-primary/30 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-lambo-primary/10 border-b border-lambo-primary/30">
            <tr>
              <th className="px-6 py-4 font-semibold text-lambo-primary uppercase tracking-wider">Mã</th>
              <th className="px-6 py-4 font-semibold text-lambo-primary uppercase tracking-wider">Tên Showroom</th>
              <th className="px-6 py-4 font-semibold text-lambo-primary uppercase tracking-wider">Địa chỉ</th>
              <th className="px-6 py-4 font-semibold text-lambo-primary uppercase tracking-wider">Trạng thái</th>
              <th className="px-6 py-4 font-semibold text-lambo-primary uppercase tracking-wider text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-lambo-primary/20">
            {showrooms.map((showroom) => (
              <tr
                key={showroom.code}
                className="bg-lambo-tertiary hover:bg-lambo-primary/5 transition-colors"
              >
                <td className="px-6 py-4 font-mono text-lambo-primary font-semibold">{showroom.code}</td>
                <td className="px-6 py-4">
                  <div className="font-semibold text-lambo-secondary">{showroom.name}</div>
                  <div className="text-xs text-gray-400 mt-1">{showroom.city}</div>
                </td>
                <td className="px-6 py-4 text-gray-300 max-w-xs truncate">{showroom.address}</td>
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex items-center px-3 py-1 text-xs font-semibold uppercase tracking-wide ${
                      showroom.status === 'Đang hoạt động' || showroom.status === 'HOAT_DONG'
                        ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                        : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                    }`}
                  >
                    {showroom.status === 'HOAT_DONG' ? 'Hoạt động' : showroom.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  <button
                    onClick={() => onEdit(showroom)}
                    className="inline-flex items-center gap-2 px-4 py-2 border border-lambo-primary text-lambo-secondary text-xs font-semibold uppercase tracking-wide hover:bg-lambo-primary hover:text-lambo-bold-black transition-colors focus:outline-none focus:ring-2 focus:ring-lambo-primary"
                  >
                    <Edit2 className="w-4 h-4" />
                    Chỉnh sửa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
