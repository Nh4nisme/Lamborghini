import { useState, type FormEvent } from 'react'
import { ChevronDown } from 'lucide-react'
import type { AdminShowroom } from '../types'

type Tab = 'showroom' | 'dealer'
type FormField = keyof Pick<AdminShowroom, 'name' | 'code' | 'address' | 'khuVuc' | 'phone' | 'status' | 'gioMoCua' | 'gioDongCua'>

const inputClass = 'h-11 w-full border border-lambo-primary bg-lambo-tertiary px-4 text-sm text-lambo-secondary outline-none transition-colors placeholder:text-gray-500 focus:border-lambo-hover disabled:opacity-50 disabled:cursor-not-allowed'
const labelClass = 'mb-2 block text-sm font-semibold text-lambo-secondary uppercase tracking-wide'

function TextField({ label, name, value, onChange, type = 'text', required = false, placeholder, disabled = false }: { label: string; name: FormField; value: string; onChange: (name: FormField, value: string) => void; type?: string; required?: boolean; placeholder?: string; disabled?: boolean }) {
  return (
    <label className="block">
      <span className={labelClass}>
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      <input 
        required={required} 
        value={value} 
        onChange={(event) => onChange(name, event.target.value)} 
        type={type} 
        placeholder={placeholder}
        disabled={disabled}
        step={type === 'time' ? '1800' : undefined}
        pattern={type === 'time' ? '[0-9]{2}:[0-9]{2}' : undefined}
        className={inputClass} 
      />
    </label>
  )
}

function SelectField({ label, name, value, options, onChange, required = false }: { label: string; name: FormField; value: string; options: { value: string; label: string }[]; onChange: (name: FormField, value: string) => void; required?: boolean }) {
  return (
    <label className="block">
      <span className={labelClass}>
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      <div className="relative">
        <select required={required} value={value} onChange={(event) => onChange(name, event.target.value)} className={`${inputClass} appearance-none pr-10`}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown size={18} aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-lambo-primary" />
      </div>
    </label>
  )
}

export function ShowroomDetailForm({ showroom, onCancel, onSave, isSaving = false }: { showroom: AdminShowroom; onCancel: () => void; onSave: (showroom: AdminShowroom) => void; isSaving?: boolean }) {
  const [form, setForm] = useState(showroom)
  const [tab, setTab] = useState<Tab>('showroom')
  const [saved, setSaved] = useState(false)

  const updateField = (name: FormField, value: string) => {
    setForm((current) => ({ ...current, [name]: value }))
    setSaved(false)
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSave({ ...form, name: form.name.toLocaleUpperCase('vi') })
    setSaved(true)
  }

  const statusOptions = [
    { value: 'HOAT_DONG', label: 'Hoạt động' },
    { value: 'NGUNG_HOAT_DONG', label: 'Ngưng hoạt động' },
  ]

  return (
    <>
      {/* Tabs */}
      <div className="border-b-2 border-lambo-primary/30 mb-8">
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setTab('showroom')}
            className={`px-6 py-3 text-sm font-semibold uppercase tracking-wide transition-colors relative ${
              tab === 'showroom'
                ? 'text-lambo-primary after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-lambo-primary'
                : 'text-gray-400 hover:text-lambo-secondary'
            }`}
          >
            Thông tin Showroom
          </button>
          <button
            type="button"
            onClick={() => setTab('dealer')}
            className={`px-6 py-3 text-sm font-semibold uppercase tracking-wide transition-colors relative ${
              tab === 'dealer'
                ? 'text-lambo-primary after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-lambo-primary'
                : 'text-gray-400 hover:text-lambo-secondary'
            }`}
          >
            Dealer trực thuộc
          </button>
        </div>
      </div>

      {tab === 'showroom' ? (
        <form onSubmit={submit}>
          <div className="grid gap-6 md:grid-cols-2">
            <TextField label="Tên showroom" name="name" value={form.name} onChange={updateField} required />
            <TextField label="Mã showroom" name="code" value={form.code} onChange={updateField} disabled />
            
            <div className="md:col-span-2">
              <TextField label="Địa chỉ" name="address" value={form.address} onChange={updateField} required />
            </div>
            
            <TextField label="Khu vực" name="khuVuc" value={form.khuVuc || ''} onChange={updateField} disabled placeholder="Tự động từ hệ thống" />
            
            <TextField label="Số điện thoại" name="phone" value={form.phone} onChange={updateField} type="tel" placeholder="VD: +84 28 3800 0000" />
            
            <SelectField label="Trạng thái" name="status" value={form.status} options={statusOptions} onChange={updateField} required />
            
            <TextField label="Giờ mở cửa" name="gioMoCua" value={form.gioMoCua || ''} onChange={updateField} type="time" placeholder="VD: 09:00" />
            <TextField label="Giờ đóng cửa" name="gioDongCua" value={form.gioDongCua || ''} onChange={updateField} type="time" placeholder="VD: 18:00" />
          </div>

          <div className="mt-8 flex flex-wrap gap-4 items-center">
            <button 
              type="submit" 
              disabled={isSaving}
              className="h-11 px-8 bg-lambo-primary text-lambo-bold-black text-sm font-semibold uppercase tracking-wide hover:bg-lambo-hover transition-colors focus:outline-none focus:ring-2 focus:ring-lambo-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? 'Đang lưu...' : 'Lưu Showroom'}
            </button>
            <button 
              type="button" 
              onClick={onCancel}
              disabled={isSaving}
              className="h-11 px-8 border border-lambo-primary text-lambo-secondary text-sm font-semibold uppercase tracking-wide hover:bg-lambo-primary hover:text-lambo-bold-black transition-colors focus:outline-none focus:ring-2 focus:ring-lambo-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Hủy
            </button>
            {saved && (
              <p role="status" className="text-sm text-green-400">
                ✓ Đã lưu thành công
              </p>
            )}
          </div>
        </form>
      ) : (
        <div className="border border-lambo-pressed bg-lambo-tertiary px-6 py-12">
          <p className="text-xs font-semibold tracking-wide text-lambo-primary uppercase mb-3">Dealer trực thuộc</p>
          <h2 className="font-barlow text-2xl font-semibold text-lambo-secondary mb-3">
            {form.dealers ? String(form.dealers).padStart(2, '0') : '00'} DEALER
          </h2>
          <p className="text-sm text-gray-400 mb-6">
            Danh sách dealer đang được phân công tại showroom {form.name || 'này'}.
          </p>
          <button
            type="button"
            onClick={() => setTab('showroom')}
            className="px-6 py-2 border border-lambo-primary text-lambo-secondary text-sm font-semibold uppercase tracking-wide hover:bg-lambo-primary hover:text-lambo-bold-black transition-colors"
          >
            Quay lại thông tin showroom
          </button>
        </div>
      )}
    </>
  )
}
