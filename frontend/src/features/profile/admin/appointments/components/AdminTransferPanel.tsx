import { useState, type FormEvent } from 'react'
import { Button } from '../../../../../components/ui/Button'
import { Field, Input, Textarea } from '../../../../../components/ui/FormField'
import { useTransferAppointment } from '../hooks'
import { canTransfer, type AdminAppointmentDetail } from '../types'

interface FieldErrors {
    maNv?: string
    lyDo?: string
}

// UC037: kiểm tra lại các ràng buộc backend ngay trên form; backend vẫn là nơi quyết định cuối cùng.
export function AdminTransferPanel({ detail }: { detail: AdminAppointmentDetail }) {
    const [maNv, setMaNv] = useState('')
    const [lyDo, setLyDo] = useState('')
    const [errors, setErrors] = useState<FieldErrors>({})
    const { mutate, isPending, isSuccess, error, reset } = useTransferAppointment(detail.maLichHen)
    const dealer = detail.dealerHienTai

    const submit = (e: FormEvent) => {
        e.preventDefault()
        reset()
        const maNvMoi = Number(maNv)
        const next: FieldErrors = {}
        if (!Number.isInteger(maNvMoi) || maNvMoi <= 0) next.maNv = 'Nhập mã Dealer hợp lệ (số nguyên dương).'
        else if (maNvMoi === dealer?.maNV) next.maNv = 'Yêu cầu đang do Dealer này xử lý'
        if (!lyDo.trim()) next.lyDo = 'Lý do điều chuyển không được để trống'
        setErrors(next)
        if (next.maNv || next.lyDo) return

        mutate(
            { maNvMoi, lyDo: lyDo.trim() },
            {
                onSuccess: () => {
                    setMaNv('')
                    setLyDo('')
                },
            },
        )
    }

    return (
        <section aria-labelledby="admin-transfer" className="flex flex-col border border-lambo-pressed bg-lambo-tertiary p-6">
            <h2 id="admin-transfer" className="font-barlow-condensed text-[28px] font-semibold uppercase leading-8 text-lambo-secondary">
                Điều chuyển Dealer
            </h2>
            <p className="mt-4 font-barlow-body text-sm leading-5 text-lambo-secondary">
                Dealer đang phụ trách
                <br />
                <span className="text-base text-lambo-hover">
                    {dealer ? `${dealer.hoTen} · maNV ${dealer.maNV}` : 'Chưa có Dealer tiếp nhận'}
                </span>
            </p>

            {!canTransfer(detail.trangThai) ? (
                <p className="mt-8 border border-lambo-pressed p-3 font-barlow-body text-sm leading-5 text-lambo-primary/80">
                    Yêu cầu đã hoàn tất hoặc đã đóng nên không thể điều chuyển.
                </p>
            ) : (
                <form onSubmit={submit} noValidate className="mt-8 flex flex-col gap-5">
                    <Field id="maNvMoi" label="Mã Dealer mới (maNV)" required error={errors.maNv} hint={`Phải thuộc showroom ${detail.tenShowroom}.`}>
                        <Input
                            id="maNvMoi"
                            type="number"
                            min={1}
                            inputMode="numeric"
                            value={maNv}
                            aria-invalid={Boolean(errors.maNv)}
                            onChange={(e) => setMaNv(e.target.value)}
                        />
                    </Field>
                    <Field id="lyDoDieuChuyen" label="Lý do điều chuyển" required error={errors.lyDo}>
                        <Textarea
                            id="lyDoDieuChuyen"
                            rows={4}
                            maxLength={500}
                            value={lyDo}
                            aria-invalid={Boolean(errors.lyDo)}
                            onChange={(e) => setLyDo(e.target.value)}
                        />
                    </Field>

                    {error && (
                        <p role="alert" className="border border-red-800 bg-red-950/40 p-3 font-barlow-body text-sm text-red-300">
                            {error.message}
                        </p>
                    )}
                    {isSuccess && (
                        <p role="status" className="border border-emerald-800 bg-emerald-950/40 p-3 font-barlow-body text-sm text-emerald-300">
                            Đã điều chuyển yêu cầu. Dealer mới sẽ nhận thông báo.
                        </p>
                    )}

                    <Button type="submit" className="w-full justify-center" disabled={isPending}>
                        {isPending ? 'Đang điều chuyển...' : 'Điều chuyển'}
                    </Button>
                </form>
            )}
        </section>
    )
}
