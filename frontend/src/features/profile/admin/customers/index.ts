// Types
export type { Customer, CustomerTabKey, CustomerFilters, PaginationInfo } from './types'

// Hooks
export {
    useAdminCustomers,
    useAdminCustomerById,
    useSearchAdminCustomers,
    useDeleteAdminCustomer,
    useCreateAdminCustomer,
    useUpdateAdminCustomer,
} from './hooks'

// API
export { adminCustomersApi } from './api'

// Data & Constants
export { INITIAL_CUSTOMERS, PAGE_SIZE, TAB_LABELS } from './data'

// Components
export {
    AdminCustomersHeader,
    AdminCustomersToolbar,
    AdminCustomersTabs,
    AdminCustomersTable,
    AdminCustomersTableRow,
    AdminCustomersTableFooter,
} from './components'
