import { useEffect, useId, useRef, type ReactNode } from 'react'

interface ConfirmDialogProps {
    open: boolean
    title: string
    children: ReactNode
    confirmLabel: string
    busy: boolean
    error: string | null
    onConfirm: () => void
    onClose: () => void
}

// <dialog> gốc của trình duyệt: tự khóa focus trong hộp thoại, Esc để đóng, trả focus khi đóng.
export function ConfirmDialog({ open, title, children, confirmLabel, busy, error, onConfirm, onClose }: ConfirmDialogProps) {
    const ref = useRef<HTMLDialogElement>(null)
    const titleId = useId()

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
            className="m-auto w-[calc(100%-2rem)] max-w-md border border-lambo-pressed bg-lambo-tertiary p-6 text-lambo-secondary backdrop:bg-black/80"
        >
            <h2 id={titleId} className="font-barlow text-3xl font-semibold uppercase leading-9">
                {title}
            </h2>
            <div className="mt-4 font-barlow-body text-base leading-6 text-lambo-hover">{children}</div>

            {error && (
                <p role="alert" className="mt-4 border border-red-800 bg-red-950/40 p-3 font-barlow-body text-sm text-red-300">
                    {error}
                </p>
            )}

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                    type="button"
                    autoFocus
                    disabled={busy}
                    onClick={onClose}
                    className="h-10 border border-lambo-primary px-5 font-barlow text-xs font-bold uppercase tracking-[0.18em] text-lambo-primary transition-colors hover:bg-lambo-primary hover:text-black focus:outline-none focus:ring-1 focus:ring-lambo-hover disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Hủy
                </button>
                <button
                    type="button"
                    disabled={busy}
                    onClick={onConfirm}
                    className="h-10 bg-red-600 px-5 font-barlow text-xs font-bold uppercase tracking-[0.18em] text-white transition-colors hover:bg-red-700 active:bg-red-800 focus:outline-none focus:ring-1 focus:ring-red-300 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {busy ? 'Đang xử lý...' : confirmLabel}
                </button>
            </div>
        </dialog>
    )
}
