// Types
export type { 
    Appointment, 
    AppointmentTabKey, 
    AppointmentFilters, 
    PaginationInfo, 
    AppointmentResponse, 
    AppointmentDetailResponse,
    DealerResponse,
    TransferHistoryItem,
    TransferRequest,
    PageResponse 
} from './types'

// Hooks
export { useAdminAppointments, useAdminAppointmentById, useTransferAppointment, useAppointmentDealers, useAssignAppointment } from './hooks'

// API
export { adminAppointmentsApi } from './api'

// Data & Constants
export { PAGE_SIZE, TAB_LABELS, SHOWROOM_OPTIONS } from './data'

// Components
export {
    AdminAppointmentsHeader,
    AdminAppointmentsToolbar,
    AdminAppointmentsTabs,
    AdminAppointmentsTable,
    AdminAppointmentsTableRow,
    AdminAppointmentsTableFooter,
    AppointmentStatusBadge,
    AssignDealerDialog,
} from './components'
