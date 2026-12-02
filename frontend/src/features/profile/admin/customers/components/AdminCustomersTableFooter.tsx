import { AdminModelsTableFooter } from '../../models/components/AdminModelsTableFooter'

interface Props {
    page: number
    pageCount: number
    from: number
    to: number
    total: number
    onPageChange: (page: number) => void
}

export function AdminCustomersTableFooter(props: Props) {
    return <AdminModelsTableFooter {...props} unit="Customer" />
}
