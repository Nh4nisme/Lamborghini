import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { ArrowUpRight, CheckCircle2, Mail, Phone, User } from 'lucide-react'
import { Field, Input, PrimaryButton, SectionHeading, Select, Textarea, Eyebrow } from '../../../components/ui'
import { useAuth } from '../../../contexts/AuthContext'
import { useToast } from '../../../contexts/ToastContext'
import { NOTIFICATIONS_QUERY_KEY } from '../../notifications'
import { useDongXe, useModelDetail } from '../../model/hooks'
import { useShowroom } from '../../showroom/hooks'
import { useSharedConfiguration, useXeConfigurator } from '../../configurator/hooks'
import { contactApi, LOAI_LICH_HEN_OPTIONS, type AppointmentResult, type LoaiLichHen } from '../api'

// Khung giờ showroom nhận lịch (mỗi lịch hẹn 1 tiếng)
const TIME_SLOTS = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00']
const PHONE_PATTERN = /^(0|\+84)\d{9,10}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function tomorrowIso() {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

type FormErrors = Partial<Record<'loai' | 'model' | 'showroom' | 'date' | 'time' | 'name' | 'phone' | 'email' | 'consent', string>>

/**
 * Form đặt lịch hẹn (bảng lich_hen) — đích của mọi nút "Enquire".
 * Query params:
 *  - model:    maDongXe (từ trang mẫu xe), chọn sẵn mẫu xe
 *  - xe:       maXe (từ configurator), khóa mẫu xe theo xe đang cấu hình
 *  - code:     maChiaSe (configurator đã lưu), gắn thêm cấu hình (ma_cau_hinh)
 *  - showroom: maShowroom (từ trang showroom), chọn sẵn showroom
 *  - loai:     TU_VAN | LAI_THU | TU_VAN_TRAI_NGHIEM, chọn sẵn loại lịch hẹn
 */
export function EnquiryFormSection() {
  const { user } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const shareCode = searchParams.get('code')
  const loaiParam = searchParams.get('loai')
  const xeParam = Number(searchParams.get('xe')) || 0

  const { data: dongXeList = [] } = useDongXe()
  const { data: showrooms = [] } = useShowroom()
  const { data: sharedConfig, isError: isSharedError } = useSharedConfiguration(shareCode)

  const [loai, setLoai] = useState<LoaiLichHen | ''>(
    LOAI_LICH_HEN_OPTIONS.some((o) => o.value === loaiParam) ? (loaiParam as LoaiLichHen) : '',
  )
  const [maDongXe, setMaDongXe] = useState(searchParams.get('model') ?? '')
  const [maShowroom, setMaShowroom] = useState(searchParams.get('showroom') ?? '')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  // null = người dùng chưa sửa -> lấy sẵn từ tài khoản đăng nhập
  const [nameInput, setName] = useState<string | null>(null)
  const [phone, setPhone] = useState('')
  const [emailInput, setEmail] = useState<string | null>(null)
  const name = nameInput ?? user?.hoTen ?? ''
  const email = emailInput ?? user?.email ?? ''
  const [note, setNote] = useState('')
  const [consent, setConsent] = useState(false)

  const [errors, setErrors] = useState<FormErrors>({})
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [result, setResult] = useState<AppointmentResult | null>(null)

  // Dòng xe -> phiên bản đại diện (maXe) qua API modeldetail
  const { data: modelDetail } = useModelDetail(Number(maDongXe))
  // Đi từ configurator: xe đang cấu hình được gán luôn, không cho chọn lại
  const lockedMaXe = sharedConfig?.maXe ?? (xeParam > 0 ? xeParam : 0)
  const { data: lockedXe, isPlaceholderData: isLockedXeLoading } = useXeConfigurator(lockedMaXe)
  const usingConfigurator = lockedMaXe > 0
  const maXe = usingConfigurator ? lockedMaXe : modelDetail?.xe.maXe

  const activeShowrooms = useMemo(
    () => showrooms.filter((s) => !s.trangThaiShowroom || s.trangThaiShowroom === 'HOAT_DONG'),
    [showrooms],
  )

  // Đi từ nút Enquire (/contact#enquiry) thì cuộn tới form
  useEffect(() => {
    if (location.hash === '#enquiry') {
      document.getElementById('enquiry')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [location.hash])

  const validate = (): FormErrors => {
    const next: FormErrors = {}
    if (!loai) next.loai = 'Vui lòng chọn loại lịch hẹn'
    if (!maXe) next.model = 'Vui lòng chọn mẫu xe'
    if (!maShowroom) next.showroom = 'Vui lòng chọn showroom'
    if (!date) next.date = 'Vui lòng chọn ngày hẹn'
    else if (date < tomorrowIso()) next.date = 'Ngày hẹn phải từ ngày mai trở đi'
    if (!time) next.time = 'Vui lòng chọn giờ hẹn'
    if (!name.trim()) next.name = 'Vui lòng nhập họ tên'
    if (!PHONE_PATTERN.test(phone.trim())) next.phone = 'Số điện thoại không hợp lệ (vd. 0912345678)'
    if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Email không hợp lệ'
    if (!consent) next.consent = 'Vui lòng đồng ý để chúng tôi liên hệ'
    return next
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    setSubmitError('')
    if (Object.keys(nextErrors).length > 0 || !loai || !maXe) return

    setIsSubmitting(true)
    try {
      const response = await contactApi.createAppointment({
        loaiLichHen: loai,
        hoTenLienHe: name.trim(),
        sdtLienHe: phone.trim(),
        emailLienHe: email.trim(),
        maShowroom: Number(maShowroom),
        maXe,
        thoiGianHen: `${date}T${time}:00`,
        ghiChu: note.trim() || null,
        maCauHinh: sharedConfig?.maCauHinh ?? null,
      })
      setResult(response)
      setDate('')
      setTime('')
      setNote('')
      setConsent(false)
      toast.success(`Đã gửi yêu cầu ${response.maYeuCau}, trạng thái chờ xác nhận.`, 'Đặt lịch hẹn thành công')
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY })
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Không thể đặt lịch hẹn. Vui lòng thử lại.'
      setSubmitError(msg)
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section id="enquiry" data-node-id="8:48201" className="mx-auto max-w-[1440px] scroll-mt-24 px-6 py-20 lg:px-[120px]">
      <Eyebrow>Yêu cầu tư vấn / Đặt lịch hẹn</Eyebrow>
      <SectionHeading className="mt-4">Chia sẻ nhu cầu của bạn.</SectionHeading>
      <p className="mt-6 text-lg leading-7 text-[#e5e5e5]">
        Đặt lịch tư vấn hoặc lái thử tại showroom. Chuyên viên của showroom sẽ xác nhận lịch hẹn qua email.
      </p>

      {result && (
        <div className="mt-10 flex items-start gap-3 border border-lambo-primary bg-lambo-dark-light p-5 text-[#e5e5e5]" role="status">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-lambo-primary" />
          <div>
            <p className="font-semibold text-white">
              Đã gửi yêu cầu <span className="text-lambo-primary">{result.maYeuCau}</span>, trạng thái chờ xác nhận.
            </p>
            <p className="mt-1 text-sm text-[#a3a3a3]">{result.thongBao}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-12 flex flex-col gap-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <Field id="appointment-type" label="Loại lịch hẹn" required error={errors.loai} hint="Tư vấn mua xe, lái thử, hoặc cả hai trong một buổi hẹn.">
            <Select id="appointment-type" value={loai} onChange={(e) => setLoai(e.target.value as LoaiLichHen)}>
              <option value="" disabled>
                Chọn loại lịch hẹn
              </option>
              {LOAI_LICH_HEN_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </Field>

          {usingConfigurator ? (
            <Field
              id="model-of-interest"
              label="Mẫu xe đang cấu hình"
              hint={
                sharedConfig
                  ? `Cấu hình "${sharedConfig.tenCauHinh}" (mã ${sharedConfig.maChiaSe}) sẽ gửi kèm lịch hẹn.`
                  : 'Lấy từ xe bạn đang cấu hình.'
              }
            >
              <Input id="model-of-interest" value={isLockedXeLoading ? 'Đang tải...' : lockedXe?.tenPhienBan || `Xe #${lockedMaXe}`} readOnly />
            </Field>
          ) : (
            <Field
              id="model-of-interest"
              label="Mẫu xe quan tâm"
              required
              error={errors.model ?? (shareCode && isSharedError ? 'Không tìm thấy cấu hình theo mã chia sẻ, vui lòng chọn mẫu xe.' : undefined)}
              hint={modelDetail ? `Phiên bản: ${modelDetail.xe.tenPhienBan}` : 'Chọn dòng xe bạn muốn tư vấn hoặc lái thử.'}
            >
              <Select id="model-of-interest" value={maDongXe} onChange={(e) => setMaDongXe(e.target.value)}>
                <option value="" disabled>
                  Chọn mẫu xe
                </option>
                {dongXeList.map((dx) => (
                  <option key={dx.maDongXe} value={String(dx.maDongXe)}>
                    {dx.tenDongXe}
                  </option>
                ))}
              </Select>
            </Field>
          )}
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <Field id="showroom" label="Showroom" required error={errors.showroom}>
            <Select id="showroom" value={maShowroom} onChange={(e) => setMaShowroom(e.target.value)}>
              <option value="" disabled>
                Chọn showroom
              </option>
              {activeShowrooms.map((s) => (
                <option key={s.maShowroom} value={String(s.maShowroom)}>
                  {s.tenShowroom}
                </option>
              ))}
            </Select>
          </Field>
          <Field id="appointment-date" label="Ngày hẹn" required error={errors.date}>
            <Input id="appointment-date" type="date" min={tomorrowIso()} value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <Field id="appointment-time" label="Giờ hẹn" required error={errors.time}>
            <Select id="appointment-time" value={time} onChange={(e) => setTime(e.target.value)}>
              <option value="" disabled>
                Chọn giờ
              </option>
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <Field id="full-name" label="Họ và tên" required error={errors.name}>
            <div className="relative">
              <Input id="full-name" type="text" maxLength={150} value={name} onChange={(e) => setName(e.target.value)} placeholder="Nguyễn Văn A" className="pr-10" />
              <User className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-lambo-primary" />
            </div>
          </Field>
          <Field id="phone" label="Số điện thoại" required error={errors.phone}>
            <div className="relative">
              <Input id="phone" type="tel" maxLength={15} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0912345678" className="pr-10" />
              <Phone className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-lambo-primary" />
            </div>
          </Field>
          <Field id="email" label="Email" required error={errors.email} hint="Email xác nhận lịch hẹn sẽ gửi tới địa chỉ này.">
            <div className="relative">
              <Input id="email" type="email" maxLength={150} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="pr-10" />
              <Mail className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-lambo-primary" />
            </div>
          </Field>
        </div>

        <Field id="message" label="Ghi chú" hint="Không bắt buộc. Tối đa 500 ký tự.">
          <Textarea
            id="message"
            maxLength={500}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Nhu cầu, câu hỏi hoặc yêu cầu riêng cho buổi hẹn."
            className="h-[160px] resize-none"
          />
        </Field>

        <div>
          <label className="flex items-start gap-3 text-base text-[#e5e5e5]">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 accent-lambo-primary"
            />
            <span>Tôi đồng ý để Lamborghini dùng thông tin trên để liên hệ về lịch hẹn. <span className="text-lambo-primary">*</span></span>
          </label>
          {errors.consent && <p className="mt-2 pl-8 text-xs text-red-500">{errors.consent}</p>}
        </div>

        <div>
          <PrimaryButton type="submit" disabled={isSubmitting} icon={<ArrowUpRight className="h-4 w-4" />}>
            {isSubmitting ? 'Đang gửi...' : 'Đặt lịch hẹn'}
          </PrimaryButton>
          {submitError && <p className="mt-4 text-sm text-red-500">{submitError}</p>}
          <p className="mt-4 text-xs text-[#a3a3a3]">* Trường bắt buộc.</p>
        </div>
      </form>
    </section>
  )
}
