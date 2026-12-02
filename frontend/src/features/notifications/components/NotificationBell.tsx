import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlarmClock,
  ArrowRightLeft,
  Bell,
  CalendarCheck2,
  CheckCheck,
  Sparkles,
  XCircle,
} from 'lucide-react'
import { useAuth } from '../../../contexts/AuthContext'
import { useToast } from '../../../contexts/ToastContext'
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from '../hooks'
import type { LoaiThongBao, ThongBaoItem } from '../types'

function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return ''
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000)
  if (diffSec < 60) return 'Vừa xong'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin} phút trước`
  const diffHour = Math.floor(diffMin / 60)
  if (diffHour < 24) return `${diffHour} giờ trước`
  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function getTypeStyle(loai: LoaiThongBao) {
  switch (loai) {
    case 'DANG_KY':
      return {
        label: 'Tài khoản',
        Icon: Sparkles,
        iconClass: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
      }
    case 'NHAC_LICH':
      return {
        label: 'Nhắc lịch',
        Icon: AlarmClock,
        iconClass: 'text-lambo-primary bg-lambo-primary/10 border-lambo-primary/30',
      }
    case 'LICH_BI_TU_CHOI':
      return {
        label: 'Từ chối',
        Icon: XCircle,
        iconClass: 'text-red-400 bg-red-500/10 border-red-500/30',
      }
    case 'DIEU_CHUYEN':
      return {
        label: 'Điều chuyển',
        Icon: ArrowRightLeft,
        iconClass: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
      }
    case 'TRANG_THAI_LICH_HEN':
    default:
      return {
        label: 'Lịch hẹn',
        Icon: CalendarCheck2,
        iconClass: 'text-sky-400 bg-sky-500/10 border-sky-500/30',
      }
  }
}

export function NotificationBell() {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()
  const toast = useToast()

  const { data, isLoading } = useNotifications()
  const markReadMutation = useMarkNotificationRead()
  const markAllReadMutation = useMarkAllNotificationsRead()

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  if (!isAuthenticated) return null

  const notifications = data?.danhSach ?? []
  const unreadCount = data?.chuaDoc ?? 0

  const resolveDestination = (item: ThongBaoItem): string | null => {
    if (!item.maLichHen) return null
    if (user?.vaiTro === 'DEALER') {
      return `/my-space/dealer/appointment/${item.maLichHen}`
    }
    if (user?.vaiTro === 'SUPER_ADMIN' || user?.vaiTro?.startsWith('ADMIN')) {
      return `/my-space/admin/appointments/${item.maLichHen}`
    }
    return '/my-space/appointments'
  }

  const handleItemClick = (item: ThongBaoItem) => {
    if (!item.daDoc) {
      markReadMutation.mutate(item.maThongBao)
    }
    const target = resolveDestination(item)
    setOpen(false)
    if (target) {
      navigate(target)
    }
  }

  const handleMarkAllRead = () => {
    markAllReadMutation.mutate(undefined, {
      onSuccess: () => {
        toast.success('Đã đánh dấu tất cả thông báo là đã đọc')
      },
      onError: () => {
        toast.error('Không thể cập nhật trạng thái thông báo')
      },
    })
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative p-2 text-lambo-primary hover:text-lambo-hover transition-colors"
        aria-label="Thông báo hệ thống"
        aria-expanded={open}
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center leading-none border border-[#1a1a1a]">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute top-full right-0 mt-2 w-80 sm:w-96 bg-[#0a0a0a] border border-[#2a2a2a] shadow-2xl animate-fadeIn rounded-md z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#121212]">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-[0.15em] text-lambo-primary">
                Thông báo hệ thống
              </span>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-lambo-primary/20 text-lambo-primary rounded">
                  {unreadCount} mới
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={markAllReadMutation.isPending}
                className="flex items-center gap-1 text-[11px] text-white/70 hover:text-lambo-primary transition-colors disabled:opacity-50"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Đọc tất cả</span>
              </button>
            )}
          </div>

          <div className="max-h-[420px] overflow-y-auto custom-scrollbar divide-y divide-white/5">
            {isLoading && (
              <div className="px-4 py-8 text-center text-xs text-white/50">
                Đang tải thông báo...
              </div>
            )}

            {!isLoading && notifications.length === 0 && (
              <div className="px-4 py-10 text-center">
                <Bell className="w-8 h-8 text-white/20 mx-auto mb-2" />
                <p className="text-sm text-white/60">Chưa có thông báo nào</p>
              </div>
            )}

            {!isLoading &&
              notifications.map((item) => {
                const { label, Icon, iconClass } = getTypeStyle(item.loai)
                return (
                  <button
                    key={item.maThongBao}
                    type="button"
                    onClick={() => handleItemClick(item)}
                    className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors hover:bg-white/5 ${
                      item.daDoc ? 'opacity-70' : 'bg-lambo-primary/[0.04]'
                    }`}
                  >
                    <div
                      className={`mt-0.5 p-2 rounded border shrink-0 ${iconClass}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-white/50">
                          {label}
                          {item.maYeuCau ? ` · ${item.maYeuCau}` : ''}
                        </span>
                        <span className="text-[11px] text-white/40 shrink-0">
                          {formatRelativeTime(item.ngayTao)}
                        </span>
                      </div>
                      <p className="text-xs leading-5 text-white/90 break-words">
                        {item.noiDung}
                      </p>
                    </div>

                    {!item.daDoc && (
                      <span
                        className="mt-2 w-2 h-2 rounded-full bg-lambo-primary shrink-0"
                        aria-label="Chưa đọc"
                      />
                    )}
                  </button>
                )
              })}
          </div>
        </div>
      )}
    </div>
  )
}
