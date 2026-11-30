export type ModelStatus = 'visible' | 'draft'

export type TabKey = 'all' | 'visible' | 'draft'

export interface AdminModel {
    id: string
    code: string
    name: string
    engine: string
    version: string
    status: ModelStatus
}

export interface AdminModelFilters {
    query: string
    tab: TabKey
    page: number
}

export interface PaginationInfo {
    page: number
    pageCount: number
    from: number
    to: number
    total: number
}
