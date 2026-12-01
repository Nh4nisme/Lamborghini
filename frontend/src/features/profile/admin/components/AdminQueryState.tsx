export function AdminLoading({ label }: { label: string }) {
    return (
        <div role="status" aria-busy="true" className="flex items-center justify-center py-20">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-lambo-primary border-t-transparent" />
            <span className="sr-only">{label}</span>
        </div>
    )
}

export function AdminError({ message }: { message: string }) {
    return (
        <div role="alert" className="border border-red-800 bg-red-950/40 p-6 font-barlow-body text-sm text-red-300">
            {message}
        </div>
    )
}
