import { useState, type FormEvent } from 'react'
import { ChevronDown } from 'lucide-react'
import type { AdminShowroom } from '../types.ts'

type Tab = 'showroom' | 'dealer'
type FormField = keyof Pick<AdminShowroom, 'name' | 'code' | 'address' | 'city' | 'country' | 'phone' | 'email' | 'hours' | 'status'>

const inputClass = 'h-9 w-full border border-lambo-primary bg-lambo-tertiary px-3 text-sm font-normal text-lambo-secondary outline-none transition-colors placeholder:text-lambo-hover/70 focus:border-lambo-hover'
const labelClass = 'mb-1 block text-xs font-semibold leading-4 text-lambo-secondary'

function TextField({ label, name, value, onChange, type = 'text' }: { label: string; name: FormField; value: string; onChange: (name: FormField, value: string) => void; type?: string }) {
  return (
    <label className="block min-w-0">
      <span className={labelClass}>{label}</span>
      <input required value={value} onChange={(event) => onChange(name, event.target.value)} type={type} className={inputClass} />
    </label>
  )
}

function SelectField({ label, name, value, options, onChange }: { label: string; name: FormField; value: string; options: string[]; onChange: (name: FormField, value: string) => void }) {
  return (
    <label className="block min-w-0">
      <span className={labelClass}>{label}</span>
      <span className="relative block">
        <select value={value} onChange={(event) => onChange(name, event.target.value)} className={`${inputClass} appearance-none pr-10`}>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-lambo-primary" />
      </span>
    </label>
  )
}

export function ShowroomDetailForm({ showroom, onCancel, onSave }: { showroom: AdminShowroom; onCancel: () => void; onSave: (showroom: AdminShowroom) => void }) {
  const [form, setForm] = useState(showroom)
  const [tab, setTab] = useState<Tab>('showroom')
  const [visible, setVisible] = useState(true)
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

  return (
    <>
      <div className="mt-10 grid grid-cols-2 border-b-4 border-lambo-tertiary" role="tablist" aria-label="Thông tin showroom">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'showroom'}
          onClick={() => setTab('showroom')}
          className={`relative min-h-14 px-2 text-xs font-semibold tracking-[0.04em] transition-colors ${
            tab === 'showroom'
              ? 'text-lambo-primary after:absolute after:-bottom-1 after:left-0 after:h-1 after:w-full after:bg-lambo-primary'
              : 'text-lambo-secondary hover:text-lambo-hover'
          }`}
        >
          CẬP NHẬT SHOWROOM
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'dealer'}
          onClick={() => setTab('dealer')}
          className={`relative min-h-14 px-2 text-xs font-semibold tracking-[0.04em] transition-colors ${
            tab === 'dealer'
              ? 'text-lambo-primary after:absolute after:-bottom-1 after:left-0 after:h-1 after:w-full after:bg-lambo-primary'
              : 'text-lambo-secondary hover:text-lambo-hover'
          }`}
        >
          DEALER TRỰC THUỘC
        </button>
      </div>

      {tab === 'showroom' ? (
        <form onSubmit={submit} className="mt-9">
          <div className="grid gap-x-4 gap-y-6 sm:grid-cols-[minmax(0,2.09fr)_minmax(0,1fr)] sm:gap-x-4 sm:gap-y-7">
            <TextField label="Tên showroom *" name="name" value={form.name} onChange={updateField} />
            <TextField label="Mã showroom" name="code" value={form.code} onChange={updateField} />
            <div className="sm:col-span-2">
              <TextField label="Địa chỉ *" name="address" value={form.address} onChange={updateField} />
            </div>
            <SelectField label="Tỉnh / Thành phố *" name="city" value={form.city} options={['Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng']} onChange={updateField} />
            <SelectField label="Quốc gia / Khu vực *" name="country" value={form.country} options={['Việt Nam', 'Italy', 'Switzerland']} onChange={updateField} />
            <TextField label="Số điện thoại *" name="phone" value={form.phone} onChange={updateField} type="tel" />
            <TextField label="Email liên hệ *" name="email" value={form.email} onChange={updateField} type="email" />
            <TextField label="Giờ mở cửa" name="hours" value={form.hours} onChange={updateField} />
            <SelectField label="Trạng thái" name="status" value={form.status} options={['Đang hoạt động', 'Tạm ngưng']} onChange={updateField} />
          </div>
          <label className="mt-7 flex cursor-pointer items-center gap-3 text-xs font-semibold leading-4 text-lambo-secondary">
            <input type="checkbox" checked={visible} onChange={(event) => setVisible(event.target.checked)} className="size-5 accent-lambo-primary" />
            Hiển thị trong danh sách showroom và form Make an enquiry.
          </label>
          <div className="mt-9 flex flex-wrap gap-4">
            <button type="submit" className="h-10 min-w-[206px] bg-lambo-primary px-6 text-sm font-semibold tracking-[0.04em] text-lambo-bold-black transition-colors hover:bg-lambo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lambo-primary">
              LƯU SHOWROOM
            </button>
            <button type="button" onClick={onCancel} className="h-10 min-w-[132px] bg-lambo-secondary px-6 text-sm font-semibold tracking-[0.04em] text-lambo-bold-black transition-colors hover:bg-lambo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lambo-primary">
              HỦY
            </button>
            {saved && (
              <p role="status" className="self-center text-sm text-lambo-hover">
                Đã lưu thông tin showroom.
              </p>
            )}
          </div>
        </form>
      ) : (
        <section role="tabpanel" className="mt-9 border border-lambo-pressed bg-lambo-tertiary p-5 sm:p-6">
          <p className="text-xs font-semibold tracking-[0.08em] text-lambo-primary">DEALER TRỰC THUỘC</p>
          <h2 className="mt-2 font-barlow text-2xl font-semibold text-lambo-secondary">
            {form.city === 'Hà Nội' ? '05 DEALER' : '07 DEALER'}
          </h2>
          <p className="mt-2 text-sm leading-6 text-lambo-hover">
            Danh sách dealer đang được phân công tại showroom {form.name || form.city}.
          </p>
          <button
            type="button"
            onClick={() => setTab('showroom')}
            className="mt-5 border border-lambo-primary px-4 py-2 text-xs font-semibold tracking-[0.04em] text-lambo-secondary transition-colors hover:bg-lambo-primary hover:text-lambo-bold-black"
          >
            QUAY LẠI THÔNG TIN SHOWROOM
          </button>
        </section>
      )}
    </>
  )
}
