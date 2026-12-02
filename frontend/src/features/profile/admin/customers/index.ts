// Types
export type { Customer, CustomerTabKey, CustomerFilters, PaginationInfo, CustomerResponse, ShowroomCustomerResponse, PageResponse } from './types'

// Hooks
export {
    useAdminCustomers,
    useAdminDealer,
    useAdminCustomerById,
    useUpdateAdminCustomer,
    useDeleteAdminCustomer,
} from './hooks'

// API
export { adminCustomersApi } from './api'

// Data & Constants
export { PAGE_SIZE, TAB_LABELS } from './data'

// Components
export {
    AdminCustomersHeader,
    AdminCustomersToolbar,
    AdminCustomersTabs,
    AdminCustomersTable,
    AdminCustomersTableRow,
    AdminCustomersTableFooter,
} from './components'
