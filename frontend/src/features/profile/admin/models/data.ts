import type { AdminModel } from './types'

export const INITIAL_MODELS: AdminModel[] = [
    { id: '1', code: 'MD-001', name: 'REVUELTO', engine: 'V12 HPEV', version: 'MY2026', status: 'visible' },
    { id: '2', code: 'MD-002', name: 'TEMERARIO', engine: 'V8 HPEV', version: 'MY2026', status: 'visible' },
    { id: '3', code: 'MD-003', name: 'URUS SE', engine: 'V8 PHEV', version: 'MY2026', status: 'visible' },
    { id: '4', code: 'MD-004', name: 'HURACÁN TECNICA', engine: 'V10', version: 'MY2026', status: 'visible' },
    { id: '5', code: 'MD-005', name: 'HURACÁN STO', engine: 'V10', version: 'MY2026', status: 'draft' },
    { id: '6', code: 'MD-006', name: 'HURACÁN EVO', engine: 'V10', version: 'MY2026', status: 'visible' },
]

export const PAGE_SIZE = 5

export const TAB_LABELS: Record<string, string> = {
    all: 'Tất cả',
    visible: 'Đang hiển thị',
    draft: 'Bản nháp',
}
