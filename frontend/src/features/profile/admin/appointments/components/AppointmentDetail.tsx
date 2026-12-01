import { AlertTriangle } from 'lucide-react'
import { formatCauHinh, formatLoaiLichHen } from '../../../user/appointment/types'
import { useState } from 'react'
import type { AppointmentDetailResponse, DealerResponse, TransferHistoryItem } from '../types'
import { dealerLabel } from './AssignDealerDialog'

const fieldClass = 'h-12 w-full border border-lambo-pressed bg-lambo-tertiary px-4 text-base text-lambo-secondary outline-none focus:border-lambo-hover'

export function AppointmentDetailHeader() {
  return (
    <header>
      <p className="text-xs font-semibold leading-4 tracking-[0.08em] text-lambo-primary">
        ADMIN / PRIVATE AREA
      </p>
      <h1 className="mt-[14px] font-barlow text-[40px] font-bold leading-[1.08] text-lambo-secondary sm:text-5xl sm:leading-[52px]">
        CHI TIẾT YÊU CẦU
      </h1>
      <p className="mt-3 text-base leading-6 text-lambo-hover">
        Lamborghini · Không gian quản lý dành riêng cho ADMIN.
      </p>
    </header>
  )
}

interface AppointmentSummaryProps {
  detail: AppointmentDetailResponse
}

export function AppointmentSummary({ detail }: AppointmentSummaryProps) {
  const statusMap: Record<string, { label: string; icon: boolean }> = {
    CHO_XAC_NHAN: { label: 'Chờ xác nhận', icon: true },
    DA_XAC_NHAN: { label: 'Đã xác nhận', icon: false },
    HOAN_THANH: { label: 'Hoàn thành', icon: false },
    TU_CHOI: { label: 'Từ chối', icon: false },
    HUY: { label: 'Hủy', icon: false },
  }

  const status = statusMap[detail.trangThai || ''] || { label: detail.trangThai || '-', icon: false }

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
  }

  const formatAppointmentTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const infoRows = [
    { label: 'Loại lịch hẹn', value: formatLoaiLichHen(detail.loaiLichHen) },
    { label: 'Mô tả', value: detail.moTaNgan },
    { label: 'Thời gian hẹn', value: formatAppointmentTime(detail.thoiGianHen) },
    { label: 'Showroom', value: detail.tenShowroom },
    { label: 'Mẫu xe', value: detail.tenXe },
    { label: 'Cấu hình đính kèm', value: formatCauHinh(detail.cauHinh) || 'Không có' },
    { label: 'Số điện thoại', value: detail.sdtLienHe },
    { label: 'Email', value: detail.emailLienHe },
    { label: 'Ghi chú khách hàng', value: detail.ghiChu?.trim() || 'Không có' },
    { label: 'Dealer phụ trách', value: detail.dealerHienTai?.hoTen ?? 'Chưa phân công' },
    { label: 'Lý do từ chối / hủy', value: detail.lyDoTuChoi?.trim() },
  ].filter((row) => !!row.value)

  return (
    <section aria-label="Thông tin yêu cầu">
      <div className="flex flex-wrap items-center gap-x-[87px] gap-y-4">
        {status.icon && (
          <span className="inline-flex h-6 items-center gap-2 border border-lambo-primary bg-lambo-tertiary px-2 text-xs font-medium text-lambo-secondary">
            <AlertTriangle size={14} className="text-lambo-primary" aria-hidden="true" />
            {status.label}
          </span>
        )}
        {!status.icon && (
          <span className="inline-flex h-6 items-center gap-2 border border-lambo-pressed bg-lambo-tertiary px-2 text-xs font-medium text-lambo-secondary">
            {status.label}
          </span>
        )}
        <p className="text-xs font-semibold leading-4 tracking-[0.08em] text-lambo-primary">
          {detail.maYeuCau} &nbsp;/&nbsp; TIẾP NHẬN {formatDateTime(detail.ngayTao)}
        </p>
      </div>
      <div className="mt-11 border border-lambo-pressed bg-lambo-tertiary p-6">
        <div>
          <h2 className="font-barlow text-4xl font-semibold leading-10 text-lambo-secondary">
            {detail.hoTenLienHe.toUpperCase()}
          </h2>
          <dl className="mt-[22px] flex flex-col gap-3">
            {infoRows.map((row) => (
              <div key={row.label} className="grid grid-cols-1 gap-1 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-6">
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-lambo-primary">{row.label}</dt>
                <dd className="text-base leading-6 text-lambo-secondary">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

const HISTORY_STATUS: Record<string, string> = {
  CHO_XU_LY: 'Chờ xử lý',
  DA_DIEU_CHUYEN: 'Đã điều chuyển',
  TU_CHOI: 'Từ chối',
}

// UC036: lịch sử điều chuyển của yêu cầu (mới nhất lên đầu)
export function TransferHistory({ items }: { items: TransferHistoryItem[] }) {
  const list = [...items].sort((a, b) => b.maYeuCauDieuChuyen - a.maYeuCauDieuChuyen)

  return (
    <section aria-labelledby="history-heading">
      <h2 id="history-heading" className="text-[22px] font-semibold leading-7 text-lambo-secondary">
        LỊCH SỬ ĐIỀU CHUYỂN
      </h2>
      {list.length === 0 ? (
        <p className="mt-4 border border-lambo-pressed bg-lambo-tertiary p-5 text-sm text-lambo-hover">
          Yêu cầu chưa được điều chuyển lần nào.
        </p>
      ) : (
        <ol className="mt-5 flex flex-col gap-3">
          {list.map((item) => (
            <li key={item.maYeuCauDieuChuyen} className="border border-lambo-pressed bg-lambo-tertiary p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-base font-semibold text-lambo-secondary">
                  {item.dealerCu} <span className="text-lambo-primary">→</span> {item.dealerMoi ?? 'Chưa chọn Dealer mới'}
                </p>
                <span className="inline-flex h-6 items-center border border-lambo-pressed px-2 text-xs font-medium text-lambo-secondary">
                  {HISTORY_STATUS[item.trangThai] ?? item.trangThai}
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-lambo-hover">
                Lý do: {item.lyDoAdmin || item.noiDungDieuChuyen || 'Không ghi lý do'}
              </p>
              <p className="mt-1 text-xs leading-5 text-lambo-hover">
                {item.adminXuLy ? `Admin xử lý: ${item.adminXuLy}` : 'Admin xử lý: không ghi nhận'}
                {item.ngayDieuChuyen && ` · ${new Date(item.ngayDieuChuyen).toLocaleDateString('vi-VN')}`}
              </p>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

interface DealerTransferFormProps {
  currentDealer: string | null
  /** Dealer cùng showroom với yêu cầu (GET /admin/appointments/{id}/dealers) */
  dealers: DealerResponse[]
  dealersLoading?: boolean
  dealersError?: string | null
  currentDealerId?: number | null
  onCancel: () => void
  onSubmit: (data: { maNvMoi: number; lyDo: string; notifyEmail: boolean }) => void
  isPending?: boolean
}

export function DealerTransferForm({ 
  currentDealer, 
  dealers,
  dealersLoading = false,
  dealersError = null,
  currentDealerId = null,
  onCancel, 
  onSubmit,
  isPending = false 
}: DealerTransferFormProps) {
  const [maNvMoi, setMaNvMoi] = useState('')
  const [lyDo, setLyDo] = useState('Cân đối lịch tư vấn tại showroom, đảm bảo trải nghiệm cho khách hàng.')
  const [notifyEmail, setNotifyEmail] = useState(true)
  const [touched, setTouched] = useState(false)
  // Không cho chọn lại Dealer đang phụ trách
  const options = dealers.filter((d) => d.maNV !== currentDealerId)

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    
    setTouched(true)
    if (!maNvMoi || !lyDo.trim()) return

    onSubmit({
      maNvMoi: parseInt(maNvMoi),
      lyDo: lyDo.trim(),
      notifyEmail
    })
  }

  return (
    <section aria-labelledby="transfer-heading">
      <h2 id="transfer-heading" className="text-[22px] font-semibold leading-7 text-lambo-secondary">
        PHÂN / ĐIỀU CHUYỂN DEALER
      </h2>
      <form className="mt-7" onSubmit={handleSubmit}>
        <div className="grid gap-6 sm:grid-cols-2">
          <label className="block text-sm font-medium leading-5 tracking-[0.01em] text-lambo-secondary">
            Dealer hiện tại
            <input 
              className={`${fieldClass} mt-2`} 
              value={currentDealer || 'Chưa phân công'} 
              readOnly 
            />
          </label>
          <label className="block text-sm font-medium leading-5 tracking-[0.01em] text-lambo-secondary">
            Dealer tiếp nhận *
            <select
              required
              value={maNvMoi}
              onChange={(e) => setMaNvMoi(e.target.value)}
              disabled={dealersLoading || options.length === 0}
              aria-invalid={touched && !maNvMoi}
              className={`${fieldClass} mt-2 disabled:opacity-60`}
            >
              <option value="">
                {dealersLoading
                  ? 'Đang tải danh sách Dealer...'
                  : options.length === 0
                    ? 'Không có Dealer khác cùng showroom'
                    : 'Chọn Dealer cùng showroom'}
              </option>
              {options.map((d) => (
                <option key={d.maNV} value={d.maNV}>
                  {dealerLabel(d)}
                </option>
              ))}
            </select>
            {dealersError && <span role="alert" className="mt-1 block text-xs text-red-400">{dealersError}</span>}
            {!dealersError && touched && !maNvMoi && (
              <span role="alert" className="mt-1 block text-xs text-red-400">Vui lòng chọn Dealer tiếp nhận</span>
            )}
          </label>
        </div>
        <label className="mt-11 block text-sm font-medium leading-5 tracking-[0.01em] text-lambo-secondary">
          Lý do điều chuyển *
          <textarea
            required
            value={lyDo}
            onChange={(e) => setLyDo(e.target.value)}
            maxLength={500}
            className="mt-2 block h-32 w-full resize-y border border-lambo-pressed bg-lambo-tertiary px-4 py-4 text-base font-normal leading-6 text-lambo-secondary outline-none focus:border-lambo-hover"
          />
          <span className="mt-1 text-xs text-lambo-hover">{lyDo.length}/500</span>
        </label>
        <label className="mt-7 flex items-start gap-3 text-sm font-medium leading-6 text-lambo-secondary">
          <input
            type="checkbox"
            checked={notifyEmail}
            onChange={(e) => setNotifyEmail(e.target.checked)}
            className="h-6 w-6 shrink-0 accent-lambo-primary"
          />
          Thông báo tới Dealer hiện tại và Dealer tiếp nhận qua email.
        </label>
        <div className="mt-[60px] flex flex-wrap gap-6">
          <button
            type="submit"
            disabled={isPending || options.length === 0}
            className="h-10 w-full bg-lambo-primary px-5 text-sm font-semibold tracking-[0.04em] text-lambo-bold-black transition-colors hover:bg-lambo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lambo-primary disabled:opacity-50 sm:w-[356px]"
          >
            {isPending ? 'ĐANG XỬ LÝ...' : 'XÁC NHẬN ĐIỀU CHUYỂN'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={isPending}
            className="h-10 w-[132px] bg-lambo-secondary px-5 text-sm font-semibold tracking-[0.04em] text-lambo-bold-black transition-colors hover:bg-lambo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lambo-primary disabled:opacity-50"
          >
            HỦY
          </button>
        </div>
      </form>
    </section>
  )
}

export function AppointmentDetailFooter() {
  return (
    <footer className="mt-3 flex flex-wrap justify-between gap-3 text-xs leading-4">
      <span className="font-semibold tracking-[0.08em] text-lambo-primary">
        AUTOMOBILI LAMBORGHINI
      </span>
      <span className="text-lambo-hover sm:w-[352px]">
        VIỆT NAM / VI &nbsp; • &nbsp; © 2026 Lamborghini
      </span>
    </footer>
  )
}
