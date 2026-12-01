import type { Customer } from './types'

export const INITIAL_CUSTOMERS: Customer[] = [
    { id: '1', code: 'CU-001', name: 'Nguyễn Minh Anh', email: 'minhanh@email.com', dealer: 'Trần Hoàng Nam', status: 'active' },
    { id: '2', code: 'CU-002', name: 'Trần Quốc Bảo', email: 'quocbao@email.com', dealer: 'Trần Hoàng Nam', status: 'active' },
    { id: '3', code: 'CU-003', name: 'Lê Thảo Vy', email: 'thaovy@email.com', dealer: 'Trần Hoàng Nam', status: 'active' },
    { id: '4', code: 'CU-004', name: 'Phạm Đức Huy', email: 'duchuy@email.com', dealer: 'Nguyễn Hải Long', status: 'active' },
    { id: '5', code: 'CU-005', name: 'Võ Khánh Linh', email: 'khanhlinh@email.com', dealer: 'Nguyễn Hải Long', status: 'active' },
]

export const PAGE_SIZE = 5

export const TAB_LABELS: Record<string, string> = {
    customer: 'Customer',
    dealer: 'Dealer',
    activity: 'Hoạt động gần đây',
}
