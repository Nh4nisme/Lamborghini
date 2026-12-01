import { useMemo } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { ScrollToTop } from '../../../../components/feedback'
import {
  transformShowroomResponse,
  EMPTY_SHOWROOM,
  useAdminShowrooms,
  ShowroomPageHeader,
  ShowroomPageFooter,
  ShowroomDetailForm,
} from '../../../../features/profile/admin/showrooms'

export default function AdminShowroomDetailPage() {
  const { code } = useParams()
  const navigate = useNavigate()
  const { data, isLoading } = useAdminShowrooms()

  const showroom = useMemo(() => {
    if (code === 'new') return EMPTY_SHOWROOM
    if (!data) return null
    const showrooms = transformShowroomResponse(data)
    return showrooms.find((item) => item.code === code) || null
  }, [code, data])

  return (
    <>
      <ScrollToTop />
      <div className="min-h-screen bg-lambo-bold-black px-4 py-8 md:px-8">
        <div className="mx-auto max-w-[1200px]">
          {/* Back button */}
          <button
            onClick={() => navigate('/my-space/admin/showrooms')}
            className="inline-flex items-center gap-2 text-sm text-lambo-hover hover:text-lambo-primary transition-colors mb-6"
          >
            <ArrowLeft size={16} />
            <span>Quay lại danh sách</span>
          </button>

          <ShowroomPageHeader detail />

          {isLoading && (
            <div className="mt-12 flex items-center justify-center py-20">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-lambo-primary border-t-transparent"></div>
            </div>
          )}

          {!isLoading &&
            (showroom ? (
              <div className="mt-12">
                <ShowroomDetailForm
                  key={showroom.code}
                  showroom={showroom}
                  onCancel={() => navigate('/my-space/admin/showrooms')}
                  onSave={() => {
                    // TODO: Tích hợp API lưu showroom khi backend có endpoint
                    console.log('Lưu showroom:', showroom)
                  }}
                />
              </div>
            ) : (
              <div className="mt-12 border border-lambo-pressed bg-lambo-tertiary p-5 text-sm text-lambo-secondary">
                Không tìm thấy showroom.{' '}
                <Link to="/my-space/admin/showrooms" className="text-lambo-primary underline">
                  Quay lại danh sách
                </Link>
              </div>
            ))}

          <ShowroomPageFooter />
        </div>
      </div>
    </>
  )
}
