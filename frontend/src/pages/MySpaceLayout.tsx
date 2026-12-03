import { useState, useEffect } from 'react'
import { Outlet, useLocation, Link, Navigate } from 'react-router-dom'
import { Menu, X, LayoutGrid, Car, Key, FileText, LogOut, Users, CalendarDays, Building2, BarChart3 } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

type UserRole = 'customer' | 'dealer' | 'admin' | 'admin-showroom'

/** Vai trò (vaiTro từ backend) có được mở đường dẫn này trong My Space không; trang gốc /my-space ai cũng vào được */
function duocVao(pathname: string, vaiTro: string | undefined) {
  if (!vaiTro) return false
  if (pathname.startsWith('/my-space/dealer')) return vaiTro === 'DEALER'
  if (pathname.startsWith('/my-space/admin')) return vaiTro === 'SUPER_ADMIN' || vaiTro.startsWith('ADMIN')
  if (pathname === '/my-space' || pathname === '/my-space/') return true
  return vaiTro === 'CUSTOMER'
}

interface MenuItem {
  icon: React.ComponentType<{ className?: string }>
  label: string
  path: string
}

const roleConfigs: Record<UserRole, {
  title: string
  menuItems: MenuItem[]
  defaultPath: string
}> = {
  customer: {
    title: 'CUSTOMER AREA',
    defaultPath: '/my-space/appointments',
    menuItems: [
      { icon: LayoutGrid, label: 'Lịch hẹn của tôi', path: '/my-space/appointments' },
      { icon: Car, label: 'Cấu hình đã lưu', path: '/my-space/saved-configurations' },
      { icon: FileText, label: 'Thông tin cá nhân', path: '/my-space/information' },
    ]
  },
  dealer: {
    title: 'DEALER AREA',
    defaultPath: '/my-space/dealer/appointment',
    menuItems: [
      { icon: LayoutGrid, label: 'Lịch hẹn phụ trách', path: '/my-space/dealer/appointment' },
      { icon: Users, label: 'Khách hàng của tôi', path: '/my-space/dealer/my-customer' },
      { icon: Key, label: 'Hồ sơ Dealer', path: '/my-space/dealer/information' },
      { icon: FileText, label: 'Thông tin showroom', path: '' },
    ]
  },
  admin: {
    title: 'SUPER ADMIN AREA',
    defaultPath: '/my-space/admin/statistics',
    menuItems: [
      { icon: BarChart3, label: 'Thống kê', path: '/my-space/admin/statistics' },
      { icon: Car, label: 'Danh mục xe', path: '/my-space/admin/models' },
      { icon: Users, label: 'Tài khoản', path: '/my-space/admin/customers' },
      { icon: CalendarDays, label: 'Yêu cầu & lịch hẹn', path: '/my-space/admin/appointments' },
      { icon: Building2, label: 'Hệ thống Showroom', path: '/my-space/admin/showrooms' },
    ]
  },
  'admin-showroom': {
    title: 'ADMIN SHOWROOM AREA',
    defaultPath: '/my-space/admin/statistics',
    menuItems: [
      { icon: BarChart3, label: 'Thống kê', path: '/my-space/admin/statistics' },
      { icon: Users, label: 'Tài khoản', path: '/my-space/admin/customers' },
      { icon: CalendarDays, label: 'Yêu cầu & lịch hẹn', path: '/my-space/admin/appointments' },
      { icon: Building2, label: 'Hệ thống Showroom', path: '/my-space/admin/showrooms' },
    ]
  }
}

export default function MySpaceLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const location = useLocation()
  const { user, logout, isLoading, openAuthModal } = useAuth()

  useEffect(() => {
    if (!isLoading && !user) {
      openAuthModal('login', { redirectTo: '/my-space' })
    }
  }, [isLoading, user, openAuthModal])
  
  // Map backend role to frontend role format
  const userRole: UserRole = user?.vaiTro === 'CUSTOMER' ? 'customer' 
    : user?.vaiTro === 'DEALER' ? 'dealer' 
    : user?.vaiTro === 'ADMIN' || user?.vaiTro === 'SUPER_ADMIN' ? 'admin'
    : user?.vaiTro === 'ADMIN_QUAN_LY_SHOWROOM' ? 'admin-showroom'
    : 'customer'
  
  const config = roleConfigs[userRole]
  
  // Check if we're at the root /my-space path
  const isRootPath = location.pathname === '/my-space'

  // Chặn theo vai trò: chưa đăng nhập thì về trang đăng nhập; mở trang của vai trò khác (gõ URL)
  // thì về trang chính của mình, nếu trang đó cũng không hợp lệ thì về /my-space
  if (isLoading) return null
  if (!user) return <Navigate to="/" replace />
  if (!duocVao(location.pathname, user.vaiTro)) {
    return <Navigate to={duocVao(config.defaultPath, user.vaiTro) ? config.defaultPath : '/my-space'} replace />
  }

  const handleLogout = async () => {
    await logout()
    window.location.href = '/'
  }

  return (
    <div className="flex min-h-screen pt-16 bg-lambo-bold-black">
      {/* Sidebar Toggle Button - Fixed */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className={`fixed top-20 z-50 p-2.5 bg-lambo-primary text-[#1a1a1a] rounded-r-md hover:bg-lambo-hover transition-all duration-300 shadow-lg ${
          sidebarOpen ? 'left-[280px]' : 'left-0'
        }`}
        aria-label="Toggle sidebar"
      >
        {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-[#282928] border-r border-lambo-primary/30 transition-all duration-300 ease-in-out z-40 overflow-hidden ${
          sidebarOpen ? 'w-[280px]' : 'w-0'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="bg-gradient-to-b from-[#1a1a1a] to-[#282928] px-6 py-6 border-b border-lambo-primary/30">
            <h2 className="text-lambo-primary text-lg font-bold uppercase tracking-[0.15em] font-barlow mb-2">
              {config.title}
            </h2>
            <p className="text-white/60 text-xs font-barlow-body">
              {user?.hoTen} · {
                user?.vaiTro === 'CUSTOMER' ? 'Customer' 
                : user?.vaiTro === 'DEALER' ? 'Dealer' 
                : user?.vaiTro === 'SUPER_ADMIN' ? 'Super Admin'
                : user?.vaiTro === 'ADMIN' ? 'Admin'
                : user?.vaiTro === 'ADMIN_QUAN_LY_SHOWROOM' ? 'Admin Showroom'
                : 'Administrator'
              }
            </p>
          </div>

          {/* Menu Items */}
          <nav className="flex-1 px-4 py-6 overflow-y-auto custom-scrollbar">
            <div className="space-y-2">
              {config.menuItems.map((item, index) => {
                const Icon = item.icon
                const isActive = location.pathname === item.path
                const hasPath = item.path !== ''

                const className = `
                  flex items-center gap-3 px-4 py-3.5 rounded-sm transition-all duration-200 group
                  ${isActive
                    ? 'bg-lambo-primary text-[#1a1a1a] hover:bg-lambo-hover'
                    : hasPath
                      ? 'text-white/70 hover:bg-white/5 hover:text-white'
                      : 'text-white/40 cursor-not-allowed'
                  }
                `

                const content = (
                  <>
                    <Icon className={`w-5 h-5 ${isActive ? 'text-[#1a1a1a]' : ''}`} />
                    <span className="text-sm font-medium font-barlow-body tracking-wide">
                      {item.label}
                    </span>
                    {!hasPath && (
                      <span className="ml-auto text-xs text-white/30">(Soon)</span>
                    )}
                  </>
                )

                return hasPath ? (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={className}
                  >
                    {content}
                  </Link>
                ) : (
                  <div
                    key={item.label + index}
                    className={className}
                  >
                    {content}
                  </div>
                )
              })}
            </div>
          </nav>

          {/* Footer - Logout */}
          <div className="px-4 py-4 border-t border-white/10">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-white/70 hover:text-lambo-primary hover:bg-white/5 rounded-sm transition-all duration-200"
            >
              <LogOut className="w-5 h-5" />
              <span className="text-sm font-medium font-barlow-body">Đăng xuất</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main
        className={`flex-1 transition-all duration-300 ease-in-out ${
          sidebarOpen ? 'ml-[280px]' : 'ml-0'
        } min-h-[calc(100vh-4rem)]`}
      >
        <div className="container mx-auto px-6 py-8">
          {isRootPath ? <Navigate to={config.defaultPath} replace /> : <Outlet />}
        </div>
      </main>
    </div>
  )
}
