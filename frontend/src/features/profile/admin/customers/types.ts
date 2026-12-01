export type CustomerTabKey = 'customer' | 'dealer' | 'activity'

/**
 * Customer interface
 */
export interface Customer {
    id: string
    code: string
    name: string
    email: string
    dealer: string
    status?: 'active' | 'inactive'
}

export interface CustomerFilters {
    query: string
    tab: CustomerTabKey
    page: number
}

export interface PaginationInfo {
    page: number
    pageCount: number
    from: number
    to: number
    total: number
}
