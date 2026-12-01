import { ConfirmDialog } from '../../components/ConfirmDialog'
import { useDeleteAdminModel } from '../hooks'

export interface DeleteTarget {
    maXe: number
    ten: string
}

interface AdminModelDeleteDialogProps {
    target: DeleteTarget | null
    onClose: () => void
    onDeleted: () => void
}

// UC028: backend chặn xóa (409) khi xe đã có trong lịch hẹn hoặc bản cấu hình; lỗi hiện ngay trong hộp thoại.
export function AdminModelDeleteDialog({ target, onClose, onDeleted }: AdminModelDeleteDialogProps) {
    const { mutate, isPending, error, reset } = useDeleteAdminModel()

    const close = () => {
        reset()
        onClose()
    }

    return (
        <ConfirmDialog
            open={target !== null}
            title="Xóa xe"
            confirmLabel="Xóa xe"
            busy={isPending}
            error={error?.message ?? null}
            onClose={close}
            onConfirm={() => target && mutate(target.maXe, { onSuccess: () => { reset(); onDeleted() } })}
        >
            Bạn sắp xóa <strong className="text-lambo-secondary">{target?.ten}</strong>. Chỉ xóa được khi xe chưa có trong lịch hẹn hoặc bản cấu hình nào, và không thể hoàn tác.
        </ConfirmDialog>
    )
}
