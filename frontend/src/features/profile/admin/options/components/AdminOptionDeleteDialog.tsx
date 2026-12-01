import { ConfirmDialog } from '../../components/ConfirmDialog'
import { useDeleteAdminOption } from '../hooks'
import type { AdminOption, DeleteResult } from '../types'

interface AdminOptionDeleteDialogProps {
    target: AdminOption | null
    onClose: () => void
    onDone: (result: DeleteResult) => void
}

// UC029: tùy chọn đã nằm trong cấu hình thì backend không xóa hẳn mà chuyển sang ẩn, kết quả báo lại qua onDone.
export function AdminOptionDeleteDialog({ target, onClose, onDone }: AdminOptionDeleteDialogProps) {
    const { mutate, isPending, error, reset } = useDeleteAdminOption()

    const close = () => {
        reset()
        onClose()
    }

    return (
        <ConfirmDialog
            open={target !== null}
            title="Xóa tùy chọn"
            confirmLabel="Xóa tùy chọn"
            busy={isPending}
            error={error?.message ?? null}
            onClose={close}
            onConfirm={() => target && mutate(target.maTuyChon, { onSuccess: (result) => { reset(); onDone(result) } })}
        >
            Bạn sắp xóa <strong className="text-lambo-secondary">{target?.tenTuyChon}</strong>.
            {target && target.soCauHinhDangDung > 0
                ? ` Tùy chọn đang nằm trong ${target.soCauHinhDangDung} bản cấu hình nên sẽ được chuyển sang trạng thái ẩn thay vì xóa.`
                : ' Tùy chọn chưa được dùng trong cấu hình nào nên sẽ bị xóa hẳn và không thể hoàn tác.'}
        </ConfirmDialog>
    )
}
