import { authHttp, handleExpiredSession } from '../../../../api/http'
import type {
  AccountStatisticsResponse,
  AppointmentStatisticsResponse,
  CatalogStatisticsResponse,
  ConfigurationStatisticsResponse,
  OverviewStatisticsResponse,
} from './types'

/** Ghép query string ?quarter=&year= nếu người dùng có truyền tham số lọc. */
function buildQuery(quarter?: number, year?: number, extra?: Record<string, string | undefined>): string {
  const params = new URLSearchParams()
  if (quarter !== undefined) params.set('quarter', String(quarter))
  if (year !== undefined) params.set('year', String(year))
  if (extra) {
    for (const [k, v] of Object.entries(extra)) {
      if (v) params.set(k, v)
    }
  }
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

function extractFilename(disposition: string | null, fallback: string): string {
  if (!disposition) return fallback
  const utf8Match = disposition.match(/filename\*=UTF-8''([^;]+)/i)
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].replace(/["']/g, ''))
    } catch {
      return utf8Match[1].replace(/["']/g, '')
    }
  }
  const match = disposition.match(/filename="?([^";]+)"?/i)
  return match?.[1] || fallback
}

/**
 * Client gọi các API thống kê theo Quý/Năm cho trang AdminStatisticsPage.
 * Tự động đính kèm JWT token thông qua authHttp.
 */
export const adminStatisticsApi = {
  /** Tab Tổng quan (hỗ trợ cả SUPER_ADMIN và ADMIN_QUAN_LY_SHOWROOM). */
  getOverview: (quarter?: number, year?: number) =>
    authHttp<OverviewStatisticsResponse>(`/admin/statistics/overview${buildQuery(quarter, year)}`),

  /** Tab Lịch hẹn & điều chuyển (hỗ trợ cả SUPER_ADMIN và ADMIN_QUAN_LY_SHOWROOM). */
  getAppointments: (quarter?: number, year?: number) =>
    authHttp<AppointmentStatisticsResponse>(`/admin/statistics/appointments${buildQuery(quarter, year)}`),

  /** Tab Cấu hình xe (chỉ SUPER_ADMIN / ADMIN). */
  getConfigurations: (quarter?: number, year?: number) =>
    authHttp<ConfigurationStatisticsResponse>(`/admin/statistics/configurations${buildQuery(quarter, year)}`),

  /** Tab Danh mục & kho (chỉ SUPER_ADMIN / ADMIN). */
  getCatalog: () =>
    authHttp<CatalogStatisticsResponse>('/admin/statistics/catalog'),

  /** Tab Tài khoản & nội dung (chỉ SUPER_ADMIN / ADMIN). */
  getAccounts: (quarter?: number, year?: number) =>
    authHttp<AccountStatisticsResponse>(`/admin/statistics/accounts${buildQuery(quarter, year)}`),

  /** Xuất báo cáo thống kê PDF theo bộ lọc Quý/Năm (hỗ trợ SUPER_ADMIN, ADMIN, ADMIN_QUAN_LY_SHOWROOM). */
  exportPdf: async (quarter?: number, year?: number, tab?: string): Promise<{ blob: Blob; filename: string }> => {
    const token = localStorage.getItem('accessToken')
    const res = await fetch(`/api/admin/statistics/export-pdf${buildQuery(quarter, year, { tab })}`, {
      method: 'GET',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    })

    if (!res.ok) {
      const body = await res.json().catch(() => null)
      handleExpiredSession(res.status, body)
      throw new Error(body?.message || `Không thể xuất báo cáo PDF (HTTP ${res.status})`)
    }

    const blob = await res.blob()
    const fallback = `bao-cao-thong-ke-Q${quarter ?? ''}-${year ?? ''}.pdf`
    const filename = extractFilename(res.headers.get('Content-Disposition'), fallback)
    return { blob, filename }
  },
}
