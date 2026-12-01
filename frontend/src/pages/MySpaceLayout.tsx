import { useState } from 'react'
import { Outlet, useLocation, Link } from 'react-router-dom'
import { Menu, X, LayoutGrid, Car, Key, FileText, Settings, LogOut, Users, CalendarDays } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import MySpaceWelcome from './MySpaceWelcome'

type UserRole = 'customer' | 'dealer' | 'admin' | 'admin-showroom'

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
      { icon: Settings, label: 'Trợ giúp', path: '' },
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
      { icon: Settings, label: 'Trợ giúp', path: '' },
    ]
  },
  admin: {
    title: 'SUPER ADMIN AREA',
    defaultPath: '/my-space/admin/models',
    menuItems: [
      { icon: Car, label: 'Danh mục xe', path: '/my-space/admin/models' },
      { icon: Users, label: 'Tài khoản', path: '/my-space/admin/customers' },
      { icon: CalendarDays, label: 'Yêu cầu & lịch hẹn', path: '/my-space/admin/appointments' },
      { icon: Settings, label: 'Cài đặt', path: '' },
    ]
  },
  'admin-showroom': {
    title: 'ADMIN SHOWROOM AREA',
    defaultPath: '/my-space/admin/customers/qlshowroom',
    menuItems: [
      { icon: Users, label: 'Tài khoản', path: '/my-space/admin/customers/qlshowroom' },
      { icon: Settings, label: 'Thông tin showroom', path: '' },
    ]
  }
}

export default function MySpaceLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const location = useLocation()
  const { user, logout } = useAuth()
  
  // Map backend role to frontend role format
  const userRole: UserRole = user?.vaiTro === 'CUSTOMER' ? 'customer' 
    : user?.vaiTro === 'DEALER' ? 'dealer' 
    : user?.vaiTro === 'ADMIN' || user?.vaiTro === 'SUPER_ADMIN' ? 'admin'
    : user?.vaiTro === 'ADMIN_QUAN_LY_SHOWROOM' ? 'admin-showroom'
    : 'customer'
  
  const config = roleConfigs[userRole]
  
  // Check if we're at the root /my-space path
  const isRootPath = location.pathname === '/my-space'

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
                const isFirstItem = index === 0
                const hasPath = item.path !== ''

                const className = `
                  flex items-center gap-3 px-4 py-3.5 rounded-sm transition-all duration-200 group
                  ${isFirstItem 
                    ? 'bg-lambo-primary text-[#1a1a1a] hover:bg-lambo-hover' 
                    : isActive
                      ? 'bg-lambo-primary/10 text-lambo-primary border-l-2 border-lambo-primary'
                      : hasPath
                        ? 'text-white/70 hover:bg-white/5 hover:text-white'
                        : 'text-white/40 cursor-not-allowed'
                  }
                `

                const content = (
                  <>
                    <Icon className={`w-5 h-5 ${isFirstItem ? 'text-[#1a1a1a]' : ''}`} />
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
          {isRootPath ? <MySpaceWelcome /> : <Outlet />}
        </div>
      </main>
    </div>
  )
}
