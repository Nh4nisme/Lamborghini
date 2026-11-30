import type { AdminModel } from './types'

export const INITIAL_MODELS: AdminModel[] = [
    { mauXe: 'REVUELTO', maXe: 'MD-001', dongCo: 'V12 HPEV', tocDoToiDa: 350, trangThai: 'HIEN_THI' },
    { mauXe: 'TEMERARIO', maXe: 'MD-002', dongCo: 'V8 HPEV', tocDoToiDa: 335, trangThai: 'HIEN_THI' },
    { mauXe: 'URUS SE', maXe: 'MD-003', dongCo: 'V8 PHEV', tocDoToiDa: 312, trangThai: 'HIEN_THI' },
    { mauXe: 'HURACÁN TECNICA', maXe: 'MD-004', dongCo: 'V10', tocDoToiDa: 325, trangThai: 'HIEN_THI' },
    { mauXe: 'HURACÁN STO', maXe: 'MD-005', dongCo: 'V10', tocDoToiDa: 310, trangThai: 'BAN_NHAP' },
    { mauXe: 'HURACÁN EVO', maXe: 'MD-006', dongCo: 'V10', tocDoToiDa: 325, trangThai: 'HIEN_THI' },
]

export const PAGE_SIZE = 5

export const TAB_LABELS: Record<string, string> = {
    all: 'Tất cả',
    visible: 'Đang hiển thị',
    draft: 'Bản nháp',
}
