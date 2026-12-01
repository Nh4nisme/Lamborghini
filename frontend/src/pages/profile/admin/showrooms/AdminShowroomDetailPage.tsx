import { useMemo } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { ScrollToTop } from '../../../../components/feedback'
import { useToast } from '../../../../contexts/ToastContext'
import {
  transformShowroomDetailResponse,
  EMPTY_SHOWROOM,
  useAdminShowroomDetail,
  useCapNhatShowroom,
  ShowroomPageHeader,
  ShowroomPageFooter,
  ShowroomDetailForm,
  type AdminShowroom,
  type CapNhatShowroomRequest,
} from '../../../../features/profile/admin/showrooms'

export default function AdminShowroomDetailPage() {
  const { code } = useParams()
  const navigate = useNavigate()
  const toast = useToast()

  // Parse mã showroom từ SR-001 -> 1
  const maShowroom = code === 'new' ? null : code ? parseInt(code.replace('SR-', '')) : null

  const { data, isLoading } = useAdminShowroomDetail(maShowroom)
  const { mutate: capNhatShowroom, isPending } = useCapNhatShowroom()

  const showroom = useMemo(() => {
    if (code === 'new') return EMPTY_SHOWROOM
    if (!data) return null
    return transformShowroomDetailResponse(data)
  }, [code, data])

  const handleSave = (updatedShowroom: AdminShowroom) => {
    if (!maShowroom) {
      toast.error('Chưa hỗ trợ tạo showroom mới')
      return
    }

    const request: CapNhatShowroomRequest = {
      tenShowroom: updatedShowroom.name,
      diaChi: updatedShowroom.address,
      khuVuc: updatedShowroom.khuVuc || null,
      soDienThoai: updatedShowroom.phone || null,
      gioMoCua: updatedShowroom.gioMoCua || null,
      gioDongCua: updatedShowroom.gioDongCua || null,
      trangThai: updatedShowroom.status,
    }

    capNhatShowroom(
      { maShowroom, request },
      {
        onSuccess: () => {
          toast.success('Cập nhật showroom thành công!')
        },
        onError: (error: Error) => {
          toast.error('Lỗi khi cập nhật: ' + error.message)
        },
      }
    )
  }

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
                  onSave={handleSave}
                  isSaving={isPending}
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
