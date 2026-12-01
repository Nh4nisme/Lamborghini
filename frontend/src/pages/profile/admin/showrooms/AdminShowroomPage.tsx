import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import { ScrollToTop } from '../../../../components/feedback'
import {
  transformShowroomResponse,
  useAdminShowrooms,
  ShowroomPageHeader,
  ShowroomPageFooter,
  ShowroomToolbar,
  ShowroomCard,
} from '../../../../features/profile/admin/showrooms'

export default function AdminShowroomPage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const { data, isLoading, isError } = useAdminShowrooms()

  const showrooms = useMemo(() => {
    if (!data) return []
    return transformShowroomResponse(data)
  }, [data])

  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('vi')
    if (!normalized) return showrooms
    return showrooms.filter((showroom) =>
      [showroom.name, showroom.code, showroom.address].some((value) => value.toLocaleLowerCase('vi').includes(normalized))
    )
  }, [query, showrooms])

  return (
    <>
      <ScrollToTop />
      <div className="min-h-screen bg-lambo-bold-black px-4 py-8 md:px-8">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-12">
          <ShowroomPageHeader />
          
          <ShowroomToolbar query={query} onQueryChange={setQuery} onAdd={() => navigate('/my-space/admin/showrooms/new')} />

          {isLoading && (
            <div className="flex items-center justify-center py-20">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-lambo-primary border-t-transparent"></div>
            </div>
          )}

          {isError && (
            <div className="rounded border border-red-500 bg-red-500/10 px-6 py-4 text-center">
              <p className="text-red-500 font-semibold">Lỗi khi tải dữ liệu</p>
              <p className="text-red-400 text-sm mt-2">Không thể tải danh sách showroom. Vui lòng thử lại sau.</p>
            </div>
          )}

          {!isLoading && !isError && (
            <>
              <section aria-labelledby="showroom-list-title">
                <h2 id="showroom-list-title" className="text-xs font-semibold leading-4 tracking-[0.08em] text-lambo-primary mb-7">
                  {String(filtered.length).padStart(2, '0')} SHOWROOM
                </h2>
                {filtered.length ? (
                  <div className="grid gap-6 sm:grid-cols-2">
                    {filtered.map((showroom) => (
                      <ShowroomCard 
                        key={showroom.code} 
                        showroom={showroom} 
                        onEdit={() => {
                          // Parse mã showroom từ SR-001 để lấy ID
                          const id = showroom.code.replace('SR-', '')
                          navigate(`/my-space/admin/showrooms/${id}`)
                        }} 
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2 border border-lambo-pressed bg-lambo-tertiary px-5 py-12 text-sm text-lambo-secondary">
                    <SearchX size={18} className="text-lambo-primary" aria-hidden="true" />
                    Không tìm thấy showroom phù hợp.
                  </div>
                )}
              </section>

              <p className="text-base leading-6 text-lambo-hover">Thông tin showroom được dùng trong form enquiry và khi phân công Dealer.</p>
              <ShowroomPageFooter />
            </>
          )}
        </div>
      </div>
    </>
  )
}
