import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Button } from '../../../../../components/ui/Button'
import { Field, Input, Select, Textarea } from '../../../../../components/ui/FormField'
import { usePatchAdminModel } from '../hooks'
import type { AdminModelDetail, CapNhatXePayload } from '../types'

type Errors = Partial<Record<'ten' | 'dongCo' | 'gia' | 'congSuat' | 'tocDo' | 'hinh' | 'giaToc' | 'tocDoDongCo' | 'phanKhoi', string>>

const str = (n: number | null) => (n == null ? '' : String(n))
const isInt = (v: string, min: number) => Number.isInteger(Number(v)) && Number(v) >= min

interface EditFormProps {
    model: AdminModelDetail
    onClose: () => void
    onSaved: () => void
    onPendingChange: (pending: boolean) => void
}

// UC027: chỉ các trường PATCH /api/admin/cars/{maXe} thật sự cập nhật; không có dòng xe.
// Backend bỏ qua trường null nên chỉ gửi trường đã đổi; ô số để trống = giữ nguyên.
function EditForm({ model, onClose, onSaved, onPendingChange }: EditFormProps) {
    const [ten, setTen] = useState(model.tenPhienBan)
    const [dongCo, setDongCo] = useState(model.dongCo)
    const [gia, setGia] = useState(str(model.giaKhoiDiem))
    const [congSuat, setCongSuat] = useState(str(model.congSuat))
    const [tocDo, setTocDo] = useState(str(model.tocDoToiDa))
    // giaToc lưu theo phần mười giây (25 = 2,5 s), form nhập theo giây
    const [giaToc, setGiaToc] = useState(model.giaToc == null ? '' : String(model.giaToc / 10))
    const [tocDoDongCo, setTocDoDongCo] = useState(str(model.tocDoDongCo))
    const [phanKhoi, setPhanKhoi] = useState(str(model.phanKhoi))
    const [hinh, setHinh] = useState(model.hinhAnh)
    const [moTa, setMoTa] = useState(model.moTa ?? '')
    const [trangThai, setTrangThai] = useState(model.trangThai)
    const [errors, setErrors] = useState<Errors>({})
    const [noChange, setNoChange] = useState(false)
    const { mutate, isPending, error } = usePatchAdminModel(model.maXe)

    useEffect(() => onPendingChange(isPending), [isPending, onPendingChange])

    const submit = (e: FormEvent) => {
        e.preventDefault()
        setNoChange(false)
        const next: Errors = {}
        if (!ten.trim()) next.ten = 'Tên phiên bản là bắt buộc'
        if (!dongCo.trim()) next.dongCo = 'Động cơ là bắt buộc'
        if (!hinh.trim()) next.hinh = 'Hình ảnh là bắt buộc'
        // DB: gia_khoi_diem >= 0, cong_suat > 0, toc_do_toi_da > 0
        if (!isInt(gia, 0)) next.gia = 'Giá khởi điểm phải là số nguyên ≥ 0'
        if (!isInt(congSuat, 1)) next.congSuat = 'Công suất phải là số nguyên > 0'
        if (!isInt(tocDo, 1)) next.tocDo = 'Tốc độ tối đa phải là số nguyên > 0'
        if (giaToc !== '' && !(Number(giaToc) > 0)) next.giaToc = 'Tăng tốc phải lớn hơn 0 giây'
        if (tocDoDongCo !== '' && !isInt(tocDoDongCo, 1)) next.tocDoDongCo = 'Phải là số nguyên > 0'
        if (phanKhoi !== '' && !isInt(phanKhoi, 1)) next.phanKhoi = 'Phải là số nguyên > 0'
        setErrors(next)
        if (Object.keys(next).length) return

        const moi: CapNhatXePayload = {
            tenPhienBan: ten.trim(),
            dongCo: dongCo.trim(),
            giaKhoiDiem: Number(gia),
            congSuat: Number(congSuat),
            tocDoToiDa: Number(tocDo),
            hinhAnh: hinh.trim(),
            moTa: moTa.trim(),
            trangThai,
            ...(giaToc !== '' && { giaToc: Math.round(Number(giaToc) * 10) }),
            ...(tocDoDongCo !== '' && { tocDoDongCo: Number(tocDoDongCo) }),
            ...(phanKhoi !== '' && { phanKhoi: Number(phanKhoi) }),
        }
        const cu: Record<string, unknown> = { ...model, moTa: model.moTa ?? '' }
        const payload = Object.fromEntries(Object.entries(moi).filter(([k, v]) => v !== cu[k])) as CapNhatXePayload
        if (Object.keys(payload).length === 0) return setNoChange(true)

        mutate(payload, { onSuccess: onSaved })
    }

    const num = (id: string, label: string, value: string, set: (v: string) => void, err?: string, extra?: { step?: string; hint?: string; required?: boolean }) => (
        <Field id={id} label={label} required={extra?.required} error={err} hint={extra?.hint}>
            <Input id={id} type="number" min={0} step={extra?.step ?? '1'} value={value} aria-invalid={Boolean(err)} onChange={(e) => set(e.target.value)} />
        </Field>
    )

    return (
        <form onSubmit={submit} noValidate className="mt-6 flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field id="xe-ten" label="Tên phiên bản" required error={errors.ten}>
                    <Input id="xe-ten" value={ten} maxLength={150} aria-invalid={Boolean(errors.ten)} onChange={(e) => setTen(e.target.value)} />
                </Field>
                <Field id="xe-trang-thai" label="Trạng thái" required>
                    <Select id="xe-trang-thai" value={trangThai} onChange={(e) => setTrangThai(e.target.value)}>
                        <option value="HIEN_THI">Hiển thị</option>
                        <option value="BAN_NHAP">Bản nháp</option>
                    </Select>
                </Field>
                <Field id="xe-dong-co" label="Động cơ" required error={errors.dongCo}>
                    <Input id="xe-dong-co" value={dongCo} maxLength={150} aria-invalid={Boolean(errors.dongCo)} onChange={(e) => setDongCo(e.target.value)} />
                </Field>
                {num('xe-gia', 'Giá khởi điểm (₫)', gia, setGia, errors.gia, { required: true })}
                {num('xe-cong-suat', 'Công suất (CV)', congSuat, setCongSuat, errors.congSuat, { required: true })}
                {num('xe-toc-do', 'Tốc độ tối đa (km/h)', tocDo, setTocDo, errors.tocDo, { required: true })}
                {num('xe-gia-toc', 'Tăng tốc 0-100 km/h (giây)', giaToc, setGiaToc, errors.giaToc, { step: '0.1', hint: 'Để trống = giữ nguyên.' })}
                {num('xe-toc-do-dong-co', 'Tốc độ động cơ tối đa (vòng/phút)', tocDoDongCo, setTocDoDongCo, errors.tocDoDongCo, { hint: 'Để trống = giữ nguyên.' })}
                {num('xe-phan-khoi', 'Dung tích (cm³)', phanKhoi, setPhanKhoi, errors.phanKhoi, { hint: 'Để trống = giữ nguyên.' })}
            </div>
            <Field id="xe-hinh" label="Đường dẫn hình ảnh" required error={errors.hinh}>
                <Input id="xe-hinh" value={hinh} maxLength={255} aria-invalid={Boolean(errors.hinh)} onChange={(e) => setHinh(e.target.value)} />
            </Field>
            <Field id="xe-mo-ta" label="Mô tả">
                <Textarea id="xe-mo-ta" rows={4} maxLength={1000} value={moTa} onChange={(e) => setMoTa(e.target.value)} />
            </Field>

            {noChange && (
                <p role="status" className="border border-lambo-pressed p-3 font-barlow-body text-sm text-lambo-primary/80">
                    Chưa có thay đổi nào để lưu.
                </p>
            )}
            {error && (
                <p role="alert" className="border border-red-800 bg-red-950/40 p-3 font-barlow-body text-sm text-red-300">
                    {error.message}
                </p>
            )}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button variant="secondary" className="justify-center" disabled={isPending} onClick={onClose}>
                    Hủy
                </Button>
                <Button type="submit" className="justify-center" disabled={isPending}>
                    {isPending ? 'Đang lưu...' : 'Lưu thay đổi'}
                </Button>
            </div>
        </form>
    )
}

interface AdminModelEditDialogProps {
    model: AdminModelDetail
    open: boolean
    onClose: () => void
    onSaved: () => void
}

export function AdminModelEditDialog({ model, open, onClose, onSaved }: AdminModelEditDialogProps) {
    const ref = useRef<HTMLDialogElement>(null)
    const titleId = useId()
    const [pending, setPending] = useState(false)

    useEffect(() => {
        const dialog = ref.current
        if (!dialog) return
        if (open && !dialog.open) dialog.showModal()
        if (!open && dialog.open) dialog.close()
    }, [open])

    return (
        <dialog
            ref={ref}
            aria-labelledby={titleId}
            onClose={onClose}
            onCancel={(e) => pending && e.preventDefault()}
            className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto border border-lambo-pressed bg-lambo-tertiary p-6 text-lambo-secondary backdrop:bg-black/80"
        >
            <h2 id={titleId} className="font-barlow text-3xl font-semibold uppercase leading-9">
                Sửa thông tin xe
            </h2>
            {/* chỉ mount khi mở để form luôn lấy dữ liệu mới nhất */}
            {open && <EditForm model={model} onClose={onClose} onSaved={onSaved} onPendingChange={setPending} />}
        </dialog>
    )
}
