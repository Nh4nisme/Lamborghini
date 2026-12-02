import { Eyebrow } from '../../../../../components/ui/Eyebrow'

interface DealerAppointmentNoteProps {
    customerMessage: string | null
}

// Chỉ hiển thị lời nhắn khách để lại khi đặt lịch (lich_hen.ghi_chu)
export function DealerAppointmentNote({ customerMessage }: DealerAppointmentNoteProps) {
    return (
        <section className="mt-12">
            <Eyebrow>Lời nhắn từ khách hàng</Eyebrow>
            <p className="mt-4 font-barlow text-lg leading-7 text-lambo-secondary">
                {customerMessage?.trim() ? `“${customerMessage}”` : 'Khách hàng không để lại lời nhắn.'}
            </p>
        </section>
    )
}
