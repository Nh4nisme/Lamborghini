import { useState } from 'react'
import { CheckCircle2, Mail, Trash2, XCircle } from 'lucide-react'
import type { Customer } from '../types'

const fieldClass = 'mt-2 h-12 w-full border border-lambo-pressed bg-lambo-tertiary px-4 text-base font-normal text-lambo-secondary outline-none focus:border-lambo-hover disabled:opacity-50 disabled:cursor-not-allowed'
const labelClass = 'block text-sm font-medium leading-5 tracking-[0.01em] text-lambo-secondary'
const buttonClass = 'h-10 w-full px-5 text-sm font-semibold tracking-[0.04em] text-lambo-bold-black transition-colors hover:bg-lambo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lambo-primary sm:w-[264px] disabled:opacity-50 disabled:cursor-not-allowed'

interface Props {
  customer: Customer
  onDelete: (customer: Customer) => void
  onUpdate: (data: { hoTen: string; email: string; sdt: string; maQuocGia: string }) => void
  isUpdating?: boolean
}

export function CustomerDetailForm({ customer, onDelete, onUpdate, isUpdating = false }: Props) {
  const [notice, setNotice] = useState('')
  const [hoTen, setHoTen] = useState(customer.name)
  const [email, setEmail] = useState(customer.email)
  const [sdt, setSdt] = useState(customer.phone === '-' ? '' : customer.phone)
  const [maQuocGia, setMaQuocGia] = useState(customer.country === '-' ? '' : customer.country)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!hoTen.trim() || !email.trim()) {
      setNotice('⚠️ Vui lòng nhập đầy đủ họ tên và email.')
      return
    }

    onUpdate({
      hoTen: hoTen.trim(),
      email: email.trim(),
      sdt: sdt.trim(),
      maQuocGia: maQuocGia.trim(),
    })
  }

  const handleDelete = () => {
    if (window.confirm(`Xóa tài khoản ${customer.name}?\n\nLưu ý: Không thể xóa nếu khách hàng đã có lịch hẹn trong hệ thống.`)) {
      onDelete(customer)
    }
  }

  const statusConfig = customer.status === 'active' 
    ? { icon: CheckCircle2, text: 'Đang hoạt động', color: 'text-lambo-primary' }
    : { icon: XCircle, text: 'Bị khóa', color: 'text-red-500' }

  const StatusIcon = statusConfig.icon

  return (
    <section aria-labelledby="customer-detail-heading">
      <div className="flex flex-wrap items-center justify-between gap-4 sm:pr-[53px]">
        <h2 
          id="customer-detail-heading" 
          className="text-[22px] font-semibold uppercase leading-7 text-lambo-secondary"
        >
          {customer.code} / {customer.name}
        </h2>
        <span className="inline-flex h-6 items-center gap-2 border border-lambo-hover bg-lambo-tertiary px-2 text-xs font-medium text-lambo-secondary">
          <StatusIcon size={14} className={statusConfig.color} aria-hidden="true" />
          {statusConfig.text}
        </span>
      </div>

      <form 
        className="mt-14" 
        onSubmit={handleSubmit}
        onChange={() => setNotice('')}
      >
        <div className="grid gap-x-6 gap-y-9 sm:grid-cols-2">
          <label className={labelClass}>
            Họ và tên *
            <input 
              required 
              value={hoTen}
              onChange={(e) => setHoTen(e.target.value)}
              className={fieldClass}
              disabled={isUpdating}
            />
          </label>

          <label className={labelClass}>
            Email *
            <span className="relative block">
              <input 
                required 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`${fieldClass} pr-12`}
                disabled={isUpdating}
              />
              <Mail 
                size={18} 
                className="pointer-events-none absolute right-4 top-[23px] text-lambo-primary" 
                aria-hidden="true" 
              />
            </span>
          </label>

          <label className={labelClass}>
            Số điện thoại
            <input 
              type="tel" 
              value={sdt}
              onChange={(e) => setSdt(e.target.value)}
              className={fieldClass}
              disabled={isUpdating}
              placeholder="Nhập số điện thoại"
            />
          </label>

          <label className={labelClass}>
            Quốc gia
            <input 
              value={maQuocGia}
              onChange={(e) => setMaQuocGia(e.target.value)}
              className={fieldClass}
              disabled={isUpdating}
              placeholder="VD: VN, US, JP"
            />
          </label>

          <label className={`${labelClass} sm:col-span-2`}>
            Ngày đăng ký
            <input 
              value={new Date(customer.createdAt).toLocaleString('vi-VN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })} 
              className={fieldClass}
              disabled
            />
          </label>
        </div>

        <div className="mt-11 flex flex-wrap gap-6">
          <button 
            type="submit" 
            className={`${buttonClass} bg-lambo-primary`}
            disabled={isUpdating}
          >
            {isUpdating ? 'ĐANG LƯU...' : 'LƯU CẬP NHẬT'}
          </button>
          <button 
            type="button" 
            onClick={handleDelete}
            className={`${buttonClass} inline-flex items-center justify-center gap-3 bg-lambo-secondary`}
            disabled={isUpdating}
          >
            <Trash2 size={15} aria-hidden="true" />
            XÓA TÀI KHOẢN
          </button>
        </div>

        {notice && (
          <p role="status" className="mt-4 text-sm text-lambo-hover">
            {notice}
          </p>
        )}
      </form>
    </section>
  )
}
