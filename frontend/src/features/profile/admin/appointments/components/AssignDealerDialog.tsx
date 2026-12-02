import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Button } from '../../../../../components/ui/Button'
import { Field, Select } from '../../../../../components/ui/FormField'
import { useAppointmentDealers, useAssignAppointment } from '../hooks'
import { useToast } from '../../../../../contexts/ToastContext'
import type { Appointment, DealerResponse } from '../types'

// Cùng định dạng mã với danh sách Dealer của admin (DL-003)
export const dealerLabel = (d: DealerResponse) => `DL-${String(d.maNV).padStart(3, '0')} · ${d.hoTen} · ${d.email}`

interface AssignFormProps {
    appointment: Appointment
    onClose: () => void
    onBusyChange: (busy: boolean) => void
}

function AssignForm({ appointment, onClose, onBusyChange }: AssignFormProps) {
    const id = Number(appointment.id)
    const [maNv, setMaNv] = useState('')
    const [touched, setTouched] = useState(false)
    const dealers = useAppointmentDealers(id)
    const { mutate, isPending, error } = useAssignAppointment()
    const toast = useToast()

    useEffect(() => onBusyChange(isPending), [isPending, onBusyChange])

    const submit = (e: FormEvent) => {
        e.preventDefault()
        setTouched(true)
        if (!maNv) return
        mutate(
            { id, maNv: Number(maNv) },
            {
                onSuccess: () => {
                    toast.success(`Đã phân công Dealer cho yêu cầu ${appointment.code}`, 'Phân công thành công')
                    onClose()
                },
                onError: (err) => {
                    toast.error(err instanceof Error ? err.message : 'Phân công thất bại')
                },
            },
        )
    }

    const list = dealers.data ?? []

    return (
        <form onSubmit={submit} noValidate className="mt-6 flex flex-col gap-5">
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 font-barlow-body text-sm">
                <dt className="text-lambo-hover">Yêu cầu</dt>
                <dd>{appointment.code} · {appointment.subject}</dd>
                <dt className="text-lambo-hover">Khách hàng</dt>
                <dd>{appointment.customer}</dd>
                <dt className="text-lambo-hover">Showroom</dt>
                <dd>{appointment.showroom}</dd>
            </dl>

            {dealers.isLoading && <p className="font-barlow-body text-sm text-lambo-hover">Đang tải danh sách Dealer...</p>}
            {dealers.isError && (
                <p role="alert" className="border border-red-800 bg-red-950/40 p-3 font-barlow-body text-sm text-red-300">
                    {dealers.error.message}
                </p>
            )}
            {dealers.isSuccess && list.length === 0 && (
                <p className="border border-lambo-pressed p-3 font-barlow-body text-sm text-lambo-hover">
                    Showroom này chưa có Dealer nào đang hoạt động.
                </p>
            )}
            {list.length > 0 && (
                <Field id="assign-dealer" label="Dealer phụ trách" required error={touched && !maNv ? 'Vui lòng chọn Dealer' : undefined}>
                    <Select id="assign-dealer" value={maNv} autoFocus aria-invalid={touched && !maNv} onChange={(e) => setMaNv(e.target.value)}>
                        <option value="">Chọn Dealer thuộc {appointment.showroom}</option>
                        {list.map((d) => (
                            <option key={d.maNV} value={d.maNV}>
                                {dealerLabel(d)}
                            </option>
                        ))}
                    </Select>
                </Field>
            )}
            {list.length > 0 && (
                <p className="font-barlow-body text-xs text-lambo-hover">
                    Admin chỉ định thì lịch hẹn chuyển ngay sang “Đã xác nhận”, Dealer không cần bấm xác nhận lại.
                </p>
            )}

            {error && (
                <p role="alert" className="border border-red-800 bg-red-950/40 p-3 font-barlow-body text-sm text-red-300">
                    {error.message}
                </p>
            )}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button size="md" variant="secondary" disabled={isPending} onClick={onClose}>
                    Hủy
                </Button>
                <Button size="md" type="submit" disabled={isPending || list.length === 0}>
                    {isPending ? 'Đang phân công...' : 'Phân công'}
                </Button>
            </div>
        </form>
    )
}

interface AssignDealerDialogProps {
    appointment: Appointment | null
    onClose: () => void
}

// Modal phân công: chỉ liệt kê Dealer cùng showroom với yêu cầu
export function AssignDealerDialog({ appointment, onClose }: AssignDealerDialogProps) {
    const ref = useRef<HTMLDialogElement>(null)
    const titleId = useId()
    const [busy, setBusy] = useState(false)
    const open = appointment !== null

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
            onCancel={(e) => busy && e.preventDefault()}
            className="m-auto w-[calc(100%-2rem)] max-w-xl border border-lambo-pressed bg-lambo-tertiary p-6 text-lambo-secondary backdrop:bg-black/80"
        >
            <h2 id={titleId} className="font-barlow text-3xl font-semibold uppercase leading-9">
                Phân công Dealer
            </h2>
            {/* mount theo từng yêu cầu để form luôn mới */}
            {appointment && <AssignForm key={appointment.id} appointment={appointment} onClose={onClose} onBusyChange={setBusy} />}
        </dialog>
    )
}
