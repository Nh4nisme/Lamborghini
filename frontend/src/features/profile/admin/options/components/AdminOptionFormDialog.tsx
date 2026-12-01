import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Button } from '../../../../../components/ui/Button'
import { Field, Input, Select } from '../../../../../components/ui/FormField'
import { AdminApiError } from '../../adminHttp'
import { maXeSo, type AdminModel } from '../../models'
import { useSaveAdminOption } from '../hooks'
import { NHOM_TUY_CHON, type AdminOption, type TrangThaiTuyChon } from '../types'

interface FormFieldsProps {
    option: AdminOption | null
    defaultNhom: number
    cars: AdminModel[]
    carsError: boolean
    onClose: () => void
    onPendingChange: (pending: boolean) => void
}

interface Errors {
    ten?: string
    hinh?: string
    gia?: string
}

// UC029: form thêm/sửa tùy chọn. Chỉ được mount khi hộp thoại mở nên state luôn khởi tạo lại.
function OptionForm({ option, defaultNhom, cars, carsError, onClose, onPendingChange }: FormFieldsProps) {
    const [nhom, setNhom] = useState(String(option?.nhomTuyChon ?? defaultNhom))
    const [ten, setTen] = useState(option?.tenTuyChon ?? '')
    const [phu, setPhu] = useState(option?.thuocTinhPhu ?? '')
    const [hinh, setHinh] = useState(option?.hinhAnh ?? '')
    const [gia, setGia] = useState(String(option?.giaCongThem ?? 0))
    const [trangThai, setTrangThai] = useState<TrangThaiTuyChon>(option?.trangThai ?? 'HIEN_THI')
    const [xe, setXe] = useState<Set<number>>(new Set(option?.danhSachMaXe))
    const [errors, setErrors] = useState<Errors>({})
    const { mutate, isPending, error } = useSaveAdminOption()

    useEffect(() => onPendingChange(isPending), [isPending, onPendingChange])

    const toggleXe = (ma: number) =>
        setXe((prev) => {
            const next = new Set(prev)
            if (!next.delete(ma)) next.add(ma)
            return next
        })

    const submit = (e: FormEvent) => {
        e.preventDefault()
        const giaSo = Number(gia)
        const next: Errors = {}
        if (!ten.trim()) next.ten = 'Tên tùy chọn là bắt buộc'
        if (!hinh.trim()) next.hinh = 'Hình ảnh là bắt buộc'
        if (gia.trim() === '' || !Number.isInteger(giaSo) || giaSo < 0) next.gia = 'Giá cộng thêm phải là số nguyên lớn hơn hoặc bằng 0'
        setErrors(next)
        if (next.ten || next.hinh || next.gia) return

        mutate(
            {
                id: option?.maTuyChon,
                body: { nhomTuyChon: Number(nhom), tenTuyChon: ten.trim(), thuocTinhPhu: phu.trim(), hinhAnh: hinh.trim(), giaCongThem: giaSo, trangThai, danhSachMaXe: [...xe] },
            },
            { onSuccess: onClose },
        )
    }

    // Backend không trả message cho 409, nên câu "đã tồn tại" đặt ở đây
    const serverError = error instanceof AdminApiError && error.status === 409 ? 'Tùy chọn đã tồn tại' : error?.message

    return (
        <form onSubmit={submit} noValidate className="mt-6 flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field id="opt-nhom" label="Nhóm" required>
                    <Select id="opt-nhom" value={nhom} onChange={(e) => setNhom(e.target.value)}>
                        {NHOM_TUY_CHON.map((n) => (
                            <option key={n.ma} value={n.ma}>
                                {n.ten}
                            </option>
                        ))}
                    </Select>
                </Field>
                <Field id="opt-trang-thai" label="Trạng thái" required>
                    <Select id="opt-trang-thai" value={trangThai} onChange={(e) => setTrangThai(e.target.value as TrangThaiTuyChon)}>
                        <option value="HIEN_THI">Hiển thị</option>
                        <option value="AN">Ẩn</option>
                    </Select>
                </Field>
            </div>
            <Field id="opt-ten" label="Tên tùy chọn" required error={errors.ten}>
                <Input id="opt-ten" value={ten} maxLength={150} aria-invalid={Boolean(errors.ten)} onChange={(e) => setTen(e.target.value)} />
            </Field>
            <Field id="opt-phu" label="Thuộc tính phụ" hint="Ví dụ: Metallic #FFCC00, gloss black, Alcantara.">
                <Input id="opt-phu" value={phu} maxLength={150} onChange={(e) => setPhu(e.target.value)} />
            </Field>
            <Field id="opt-hinh" label="Đường dẫn hình ảnh" required error={errors.hinh}>
                <Input id="opt-hinh" value={hinh} maxLength={255} aria-invalid={Boolean(errors.hinh)} onChange={(e) => setHinh(e.target.value)} />
            </Field>
            <Field id="opt-gia" label="Giá cộng thêm (₫)" required error={errors.gia}>
                <Input id="opt-gia" type="number" min={0} inputMode="numeric" value={gia} aria-invalid={Boolean(errors.gia)} onChange={(e) => setGia(e.target.value)} />
            </Field>

            <fieldset className="border border-lambo-pressed p-4">
                <legend className="px-2 font-barlow-body text-sm font-medium text-lambo-primary">Xe áp dụng</legend>
                {carsError ? (
                    <p className="font-barlow-body text-sm text-red-300">Không tải được danh sách xe.</p>
                ) : (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {cars.map((c) => {
                            const ma = maXeSo(c.maXe)
                            return (
                                <label key={ma} className="flex items-center gap-2 font-barlow-body text-base text-lambo-secondary">
                                    <input type="checkbox" checked={xe.has(ma)} onChange={() => toggleXe(ma)} className="h-4 w-4 accent-lambo-primary" />
                                    {c.mauXe}
                                </label>
                            )
                        })}
                    </div>
                )}
            </fieldset>

            {serverError && (
                <p role="alert" className="border border-red-800 bg-red-950/40 p-3 font-barlow-body text-sm text-red-300">
                    {serverError}
                </p>
            )}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button variant="secondary" className="justify-center" disabled={isPending} onClick={onClose}>
                    Hủy
                </Button>
                <Button type="submit" className="justify-center" disabled={isPending}>
                    {isPending ? 'Đang lưu...' : option ? 'Lưu thay đổi' : 'Thêm tùy chọn'}
                </Button>
            </div>
        </form>
    )
}

interface AdminOptionFormDialogProps {
    /** null: đóng; 'new': thêm mới; AdminOption: sửa */
    editing: AdminOption | 'new' | null
    defaultNhom: number
    cars: AdminModel[]
    carsError: boolean
    onClose: () => void
}

export function AdminOptionFormDialog({ editing, defaultNhom, cars, carsError, onClose }: AdminOptionFormDialogProps) {
    const ref = useRef<HTMLDialogElement>(null)
    const titleId = useId()
    const [pending, setPending] = useState(false)

    useEffect(() => {
        const dialog = ref.current
        if (!dialog) return
        if (editing && !dialog.open) dialog.showModal()
        if (!editing && dialog.open) dialog.close()
    }, [editing])

    return (
        <dialog
            ref={ref}
            aria-labelledby={titleId}
            onClose={onClose}
            onCancel={(e) => pending && e.preventDefault()}
            className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto border border-lambo-pressed bg-lambo-tertiary p-6 text-lambo-secondary backdrop:bg-black/80"
        >
            <h2 id={titleId} className="font-barlow text-3xl font-semibold uppercase leading-9">
                {editing === 'new' ? 'Thêm tùy chọn' : 'Sửa tùy chọn'}
            </h2>
            {editing && (
                <OptionForm
                    option={editing === 'new' ? null : editing}
                    defaultNhom={defaultNhom}
                    cars={cars}
                    carsError={carsError}
                    onClose={onClose}
                    onPendingChange={setPending}
                />
            )}
        </dialog>
    )
}
