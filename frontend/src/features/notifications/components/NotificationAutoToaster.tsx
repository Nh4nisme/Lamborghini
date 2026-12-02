import { useEffect } from 'react'
import { useAuth } from '../../../contexts/AuthContext'
import { useToast } from '../../../contexts/ToastContext'
import { useNotifications } from '../hooks'
import type { LoaiThongBao } from '../types'

const TOAST_META: Record<LoaiThongBao, { title: string; variant: 'success' | 'info' | 'warning' | 'error' }> = {
  DANG_KY: { title: 'Đăng ký thành công', variant: 'success' },
  TRANG_THAI_LICH_HEN: { title: 'Cập nhật lịch hẹn', variant: 'info' },
  NHAC_LICH: { title: 'Nhắc lịch hẹn', variant: 'warning' },
  LICH_BI_TU_CHOI: { title: 'Lịch hẹn bị từ chối', variant: 'error' },
  DIEU_CHUYEN: { title: 'Điều chuyển lịch hẹn', variant: 'warning' },
}

const STORAGE_PREFIX = 'lambo_toasted_notifs_'
const MAX_TOASTS_PER_BATCH = 3

function getSeenIds(maTK: number): Set<number> {
  try {
    const raw = sessionStorage.getItem(`${STORAGE_PREFIX}${maTK}`)
    if (!raw) return new Set()
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? new Set<number>(parsed) : new Set()
  } catch {
    return new Set()
  }
}

function saveSeenIds(maTK: number, ids: Set<number>) {
  try {
    // Keep only the latest 200 IDs so sessionStorage stays small
    const trimmed = Array.from(ids).slice(-200)
    sessionStorage.setItem(`${STORAGE_PREFIX}${maTK}`, JSON.stringify(trimmed))
  } catch {
    // Ignore storage quota errors
  }
}

export function NotificationAutoToaster() {
  const { user, isAuthenticated } = useAuth()
  const toast = useToast()
  const { data } = useNotifications()

  useEffect(() => {
    if (!isAuthenticated || !user?.maTK || !data?.danhSach?.length) return

    const seen = getSeenIds(user.maTK)
    const unseenUnread = data.danhSach.filter(
      (item) => !item.daDoc && !seen.has(item.maThongBao),
    )

    if (unseenUnread.length === 0) return

    // Show at most MAX_TOASTS_PER_BATCH newest unread notifications as toasts
    const toDisplay = unseenUnread.slice(0, MAX_TOASTS_PER_BATCH)
    for (const item of toDisplay) {
      const meta = TOAST_META[item.loai] ?? { title: 'Thông báo hệ thống', variant: 'info' as const }
      toast.showToast(meta.variant, item.noiDung, meta.title)
    }

    // Mark all current unread IDs as toasted in this session
    for (const item of unseenUnread) {
      seen.add(item.maThongBao)
    }
    saveSeenIds(user.maTK, seen)
  }, [data, isAuthenticated, user?.maTK, toast])

  return null
}
