import { Field, Input, Textarea } from '../../../../../components/ui/FormField'

interface DealerAppointmentRefuseFormProps {
    value: string
    onChange: (value: string) => void
    proposedDate: string
    onProposedDateChange: (value: string) => void
    proposedStartTime: string
    onProposedStartTimeChange: (value: string) => void
    proposedEndTime: string
    onProposedEndTimeChange: (value: string) => void
}

export function DealerAppointmentRefuseForm({
    value,
    onChange,
    proposedDate,
    onProposedDateChange,
    proposedStartTime,
    onProposedStartTimeChange,
    proposedEndTime,
    onProposedEndTimeChange,
}: DealerAppointmentRefuseFormProps) {
    return (
        <div className="flex flex-col gap-8">
            <Field id="lyDoTuChoi" label="Lý do từ chối" required>
                <Textarea
                    id="lyDoTuChoi"
                    rows={5}
                    placeholder="Nhập lý do từ chối lịch hẹn"
                    required
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                />
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Field id="deXuatNgay" label="Đề xuất ngày khác (không bắt buộc)">
                    <Input
                        id="deXuatNgay"
                        type="date"
                        value={proposedDate}
                        onChange={(e) => onProposedDateChange(e.target.value)}
                        className="[color-scheme:dark]"
                    />
                </Field>
                <Field id="deXuatGioBatDau" label="Từ giờ">
                    <Input
                        id="deXuatGioBatDau"
                        type="time"
                        value={proposedStartTime}
                        onChange={(e) => onProposedStartTimeChange(e.target.value)}
                        className="[color-scheme:dark]"
                    />
                </Field>
                <Field id="deXuatGioKetThuc" label="Đến giờ">
                    <Input
                        id="deXuatGioKetThuc"
                        type="time"
                        value={proposedEndTime}
                        onChange={(e) => onProposedEndTimeChange(e.target.value)}
                        className="[color-scheme:dark]"
                    />
                </Field>
            </div>
        </div>
    )
}
