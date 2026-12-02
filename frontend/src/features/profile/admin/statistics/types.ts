export interface AppointmentStatusSummary {
  total: number
  choXacNhan: number
  daXacNhan: number
  tuChoi: number
  huy: number
}

export interface QuarterTrendItem {
  quarter: number
  label: string
  appointments: number
  configurations: number
}

export interface OverviewStatisticsResponse {
  quarter: number
  year: number
  showroomScoped: boolean
  totalCustomers: number
  newCustomersInQuarter: number
  totalAppointmentsInQuarter: number
  pendingAppointmentsCount: number
  upcomingConfirmedCount: number
  totalConfigurations: number | null
  newConfigurationsInQuarter: number | null
  activeCars: number | null
  activeSeries: number | null
  totalCars: number | null
  activeShowrooms: number
  totalDealers: number
  pendingTransfersCount: number
  quarterlyTrend: QuarterTrendItem[]
  statusSummary: AppointmentStatusSummary
}

export interface PendingQueueItem {
  id: number
  code: string
  title: string
  detail: string
  type: 'APPOINTMENT' | 'TRANSFER'
}

export interface AppointmentStatisticsResponse {
  quarter: number
  year: number
  pendingAppointmentsCount: number
  pendingTransfersCount: number
  queue: PendingQueueItem[]
  transferSummary: {
    pending: number
    approved: number
    rejected: number
  }
  statusSummary: AppointmentStatusSummary
  byShowroom: {
    maShowroom: number
    tenShowroom: string
    count: number
  }[]
  byDealer: {
    maNv: number
    hoTen: string
    tenShowroom: string
    count: number
  }[]
  totalDealers: number
  confirmedAppointmentsCount: number
  otherDealersAppointmentsCount: number
}

export interface ConfigurationStatisticsResponse {
  quarter: number
  year: number
  totalConfigurationsInQuarter: number
  topModels: {
    maXe: number
    tenPhienBan: string
    configCount: number
    appointmentCount: number
  }[]
  popularOptions: {
    groupName: string
    optionName: string
    count: number
    percentage: number
  }[]
  averageValue: number
  totalValue: number
  sharedCount: number
  sharedPercentage: number
  attachedToAppointmentCount: number
  attachedPercentage: number
}

export interface CatalogStatisticsResponse {
  totalCars: number
  activeCars: number
  draftCars: number
  activeSeries: number
  carsBySeries: {
    tenDongXe: string
    count: number
  }[]
  availableOptions: number
  hiddenOptions: number
  availableParts: number
  activeShowrooms: number
  totalDealers: number
}

export interface AccountStatisticsResponse {
  quarter: number
  year: number
  totalAccounts: number
  customerCount: number
  dealerCount: number
  adminCount: number
  activeAccounts: number
  lockedAccounts: number
  totalCustomers: number
  newCustomersInQuarter: number
}
