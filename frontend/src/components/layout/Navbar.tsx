import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Search, Globe, Menu, X, ChevronDown, User, LogOut } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { useDongXe } from '../../features/model/hooks'
import { useAuth } from '../../contexts/AuthContext'
import { NotificationBell } from '../../features/notifications'

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [modelsDropdownOpen, setModelsDropdownOpen] = useState(false)
  const [aboutDropdownOpen, setAboutDropdownOpen] = useState(false)
  const [userDropdownOpen, setUserDropdownOpen] = useState(false)
  const modelsDropdownRef = useRef<HTMLDivElement>(null)
  const aboutDropdownRef = useRef<HTMLDivElement>(null)
  const userDropdownRef = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const { data: dongXeList } = useDongXe()
  const { user, isAuthenticated, logout } = useAuth()

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modelsDropdownRef.current && !modelsDropdownRef.current.contains(event.target as Node)) {
        setModelsDropdownOpen(false)
      }
      if (aboutDropdownRef.current && !aboutDropdownRef.current.contains(event.target as Node)) {
        setAboutDropdownOpen(false)
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleUserIconClick = () => {
    if (isAuthenticated) {
      navigate('/my-space')
    } else {
      navigate('/login')
    }
  }

  const handleLogout = async () => {
    await logout()
    setUserDropdownOpen(false)
    navigate('/')
  }

  return (
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#1a1a1a]/95 backdrop-blur-md border-b border-[#2a2a2a]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link
              to="/"
              className="text-lambo-primary text-xl font-bold uppercase transition-opacity hover:opacity-80 font-barlow tracking-[0.2em]"
          >
            LAMBORGHINI
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8 text-xs uppercase tracking-[0.15em] font-semibold text-white/80">
            {/* Models Dropdown */}
            <div className="relative group" ref={modelsDropdownRef}>
              <button
                  onClick={() => {
                    setModelsDropdownOpen(!modelsDropdownOpen)
                    setAboutDropdownOpen(false)
                  }}
                  className={`hover:text-white transition-colors flex items-center gap-1 py-2 ${
                      location.pathname.startsWith('/models') ? 'text-white' : ''
                  }`}
              >
                <span>MẪU XE</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${modelsDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {modelsDropdownOpen && (
                  <div className="absolute top-full left-0 mt-2 w-72 bg-[#0a0a0a] border border-[#2a2a2a] shadow-2xl animate-fadeIn">
                    <div className="p-2">
                      {dongXeList && dongXeList.length > 0 ? (
                          dongXeList
                              .filter(dx => dx.trangThai === 'HIEN_THI')
                              .map((dongXe) => (
                                  <Link
                                      key={dongXe.maDongXe}
                                      to={`/models/${dongXe.maDongXe}`}
                                      onClick={() => setModelsDropdownOpen(false)}
                                      className="block px-4 py-3 hover:bg-lambo-primary/10 transition-colors group"
                                  >
                                    <div className="text-sm font-bold text-white group-hover:text-lambo-primary uppercase tracking-wide">
                                      {dongXe.tenDongXe}
                                    </div>
                                    <div className="text-xs text-gray-500 mt-0.5">
                                      {dongXe.danhMuc}
                                    </div>
                                  </Link>
                              ))
                      ) : (
                          <div className="px-4 py-3 text-xs text-gray-600">
                            Đang tải mẫu xe...
                          </div>
                      )}
                    </div>
                  </div>
              )}
            </div>

            {/* Dealership Link - Direct navigation */}
            <Link
                to="/showroom"
                className={`hover:text-white transition-colors py-2 ${
                    location.pathname === '/showroom' ? 'text-white' : ''
                }`}
            >
              SHOWROOM
            </Link>

            {/* About Dropdown */}
            <div className="relative group" ref={aboutDropdownRef}>
              <button
                  onClick={() => {
                    setAboutDropdownOpen(!aboutDropdownOpen)
                    setModelsDropdownOpen(false)
                  }}
                  className="hover:text-white transition-colors flex items-center gap-1 py-2"
              >
                <span>GIỚI THIỆU</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${aboutDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {aboutDropdownOpen && (
                  <div className="absolute top-full left-0 mt-2 w-56 bg-[#0a0a0a] border border-[#2a2a2a] shadow-2xl animate-fadeIn">
                    <div className="p-2">
                      <Link
                          to="/about-brand"
                          onClick={() => setAboutDropdownOpen(false)}
                          className="block px-4 py-3 text-sm text-white hover:bg-lambo-primary/10 hover:text-lambo-primary transition-colors uppercase tracking-wide"
                      >
                        Công ty
                      </Link>
                      <Link
                          to="/about-us"
                          onClick={() => setAboutDropdownOpen(false)}
                          className="block px-4 py-3 text-sm text-white hover:bg-lambo-primary/10 hover:text-lambo-primary transition-colors uppercase tracking-wide"
                      >
                        Nhóm phát triển
                      </Link>
                      <a
                          href="#history"
                          onClick={() => setAboutDropdownOpen(false)}
                          className="block px-4 py-3 text-sm text-white hover:bg-lambo-primary/10 hover:text-lambo-primary transition-colors uppercase tracking-wide"
                      >
                        Lịch sử
                      </a>
                      <Link
                          to="/contact"
                          onClick={() => setAboutDropdownOpen(false)}
                          className="block px-4 py-3 text-sm text-white hover:bg-lambo-primary/10 hover:text-lambo-primary transition-colors uppercase tracking-wide"
                      >
                        Liên hệ
                      </Link>
                      {/* My Space - Desktop */}
                    </div>
                  </div>
              )}
            </div>

            {/* News Link */}
            <Link
                to="/news"
                className="hover:text-white transition-colors py-2"
            >
              TIN TỨC
            </Link>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-4">
            <Link to="/search" className="p-2 text-lambo-primary hover:text-lambo-hover transition-colors" aria-label="Tìm kiếm">
              <Search className="w-5 h-5" />
            </Link>
            <button className="p-2 text-lambo-primary hover:text-lambo-hover transition-colors" aria-label="Ngôn ngữ">
              <Globe className="w-5 h-5" />
            </button>

            <NotificationBell />

            {/* User Icon - Login/Profile */}
            {isAuthenticated ? (
              <div className="relative" ref={userDropdownRef}>
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="p-2 text-lambo-primary hover:text-lambo-hover transition-colors"
                  aria-label="Menu tài khoản"
                >
                  <User className="w-5 h-5" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute top-full right-0 mt-2 w-56 bg-[#0a0a0a] border border-[#2a2a2a] shadow-2xl animate-fadeIn rounded-md">
                    <div className="p-2">
                      <div className="px-4 py-3 border-b border-white/10">
                        <p className="text-sm font-semibold text-white">{user?.hoTen}</p>
                        <p className="text-xs text-white/60">{user?.email}</p>
                      </div>
                      <Link
                        to="/my-space"
                        onClick={() => setUserDropdownOpen(false)}
                        className="block px-4 py-3 text-sm text-white hover:bg-lambo-primary/10 hover:text-lambo-primary transition-colors"
                      >
                        Không gian của tôi
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-3 text-sm text-white hover:bg-lambo-primary/10 hover:text-lambo-primary transition-colors flex items-center gap-2"
                      >
                        <LogOut className="w-4 h-4" />
                        Đăng xuất
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={handleUserIconClick}
                className="p-2 text-lambo-primary hover:text-lambo-hover transition-colors"
                aria-label="Đăng nhập"
              >
                <User className="w-5 h-5" />
              </button>
            )}
            
            {/* Hamburger Menu Container - Mobile Only */}
            <div className="relative lg:hidden">
              <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="p-2 text-lambo-primary hover:text-lambo-hover transition-colors"
                  aria-label="Mở menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>

              {/* Hamburger Menu Dropdown */}
              {mobileMenuOpen && (
                  <div className="absolute top-full right-0 mt-2 w-screen bg-[#0d0d0d] border border-[#2a2a2a] animate-fadeInDown shadow-2xl z-50">
                    <nav className="px-6 py-6 flex flex-col gap-4 text-sm uppercase tracking-wider font-semibold text-white/80">
                      {/* Mobile Only - Navigation Items */}
                      <Link
                          to="/"
                          className="hover:text-lambo-primary transition-colors py-2"
                          onClick={() => setMobileMenuOpen(false)}
                      >
                        Trang chủ
                      </Link>

                      <div>
                        <button
                            onClick={() => setModelsDropdownOpen(!modelsDropdownOpen)}
                            className="text-left hover:text-lambo-primary py-2 flex items-center justify-between w-full"
                        >
                          <span>Mẫu xe</span>
                          <ChevronDown className={`w-4 h-4 transition-transform ${modelsDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {modelsDropdownOpen && dongXeList && (
                            <div className="ml-4 mt-2 space-y-2">
                              {dongXeList
                                  .filter(dx => dx.trangThai === 'HIEN_THI')
                                  .map((dongXe) => (
                                      <Link
                                          key={dongXe.maDongXe}
                                          to={`/models/${dongXe.maDongXe}`}
                                          onClick={() => {
                                            setMobileMenuOpen(false)
                                            setModelsDropdownOpen(false)
                                          }}
                                          className="block text-sm text-gray-400 hover:text-lambo-primary py-1"
                                      >
                                        {dongXe.tenDongXe}
                                      </Link>
                                  ))}
                            </div>
                        )}
                      </div>

                      <Link
                          to="/showroom"
                          className="hover:text-lambo-primary transition-colors py-2"
                          onClick={() => setMobileMenuOpen(false)}
                      >
                        Showroom
                      </Link>

                      <div>
                        <button
                            onClick={() => setAboutDropdownOpen(!aboutDropdownOpen)}
                            className="text-left hover:text-lambo-primary py-2 flex items-center justify-between w-full"
                        >
                          <span>Giới thiệu</span>
                          <ChevronDown className={`w-4 h-4 transition-transform ${aboutDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {aboutDropdownOpen && (
                            <div className="ml-4 mt-2 space-y-2">
                              <Link
                                  to="/about-brand"
                                  onClick={() => {
                                    setMobileMenuOpen(false)
                                    setAboutDropdownOpen(false)
                                  }}
                                  className="block text-sm text-gray-400 hover:text-lambo-primary py-1"
                              >
                                Công ty
                              </Link>
                              <Link
                                  to="/about-us"
                                  onClick={() => {
                                    setMobileMenuOpen(false)
                                    setAboutDropdownOpen(false)
                                  }}
                                  className="block text-sm text-gray-400 hover:text-lambo-primary py-1"
                              >
                                Nhóm phát triển
                              </Link>
                              <a
                                  href="#history"
                                  onClick={() => {
                                    setMobileMenuOpen(false)
                                    setAboutDropdownOpen(false)
                                  }}
                                  className="block text-sm text-gray-400 hover:text-lambo-primary py-1"
                              >
                                Lịch sử
                              </a>
                              <Link
                                  to="/contact"
                                  onClick={() => {
                                    setMobileMenuOpen(false)
                                    setAboutDropdownOpen(false)
                                  }}
                                  className="block text-sm text-gray-400 hover:text-lambo-primary py-1"
                              >
                                Liên hệ
                              </Link>
                            </div>
                        )}
                      </div>

                      <Link
                          to="/news"
                          className="hover:text-lambo-primary transition-colors py-2"
                          onClick={() => setMobileMenuOpen(false)}
                      >
                        Tin tức
                      </Link>
                    </nav>
                  </div>
              )}
            </div>
          </div>
        </div>
      </header>
  )
}