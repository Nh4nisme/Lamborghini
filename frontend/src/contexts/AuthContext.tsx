import { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from 'react'

interface User {
  maTK: number
  hoTen: string
  email: string
  vaiTro: 'CUSTOMER' | 'DEALER' | 'ADMIN' | 'SUPER_ADMIN' | 'ADMIN_QUAN_LY_SHOWROOM'
}

export type AuthModalMode = 'login' | 'register'

export interface OpenAuthModalOptions {
  stayOnPage?: boolean
  redirectTo?: string
}

interface AuthContextType {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  loginWithGoogle: (idToken: string) => Promise<void>
  logout: () => Promise<void>
  register: (data: RegisterData) => Promise<void>
  // Son - UC013: cập nhật thông tin user đang lưu (state + localStorage) sau khi sửa hồ sơ
  capNhatThongTinUser: (thongTin: Partial<Pick<User, 'hoTen'>>) => void
  isLoading: boolean
  authModalOpen: boolean
  authModalMode: AuthModalMode
  authModalOptions: OpenAuthModalOptions
  openAuthModal: (mode?: AuthModalMode, options?: OpenAuthModalOptions) => void
  closeAuthModal: () => void
  switchAuthModalMode: (mode: AuthModalMode) => void
}

interface RegisterData {
  ho: string
  ten: string
  email: string
  sdt: string
  quocGia: string
  matKhau: string
  xacNhanMatKhau: string
  emailVerificationToken: string
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('login')
  const [authModalOptions, setAuthModalOptions] = useState<OpenAuthModalOptions>({})

  const openAuthModal = useCallback((mode: AuthModalMode = 'login', options: OpenAuthModalOptions = {}) => {
    setAuthModalMode(mode)
    setAuthModalOptions(options)
    setAuthModalOpen(true)
  }, [])

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false)
    setAuthModalOptions({})
  }, [])

  const switchAuthModalMode = useCallback((mode: AuthModalMode) => {
    setAuthModalMode(mode)
  }, [])

  // Load user from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('accessToken')
    const storedUser = localStorage.getItem('user')
    
    if (storedToken && storedUser) {
      setToken(storedToken)
      setUser(JSON.parse(storedUser))
    }
    setIsLoading(false)
  }, [])

  // Mở modal đăng nhập ngay tại chỗ khi phiên hết hạn (401 từ http.ts)
  useEffect(() => {
    const handleExpired = () => {
      setUser(null)
      setToken(null)
      setAuthModalMode('login')
      setAuthModalOptions({})
      setAuthModalOpen(true)
    }

    window.addEventListener('auth:expired', handleExpired)
    return () => window.removeEventListener('auth:expired', handleExpired)
  }, [])

  const login = useCallback(async (email: string, matKhau: string) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, matKhau })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Đăng nhập thất bại')
      }

      const data = await response.json()
      
      // Save to state and localStorage
      setToken(data.accessToken)
      setUser(data.nguoiDung)
      localStorage.setItem('accessToken', data.accessToken)
      localStorage.setItem('user', JSON.stringify(data.nguoiDung))
      
    } catch (error) {
      console.error('Login error:', error)
      throw error
    }
  }, [])

  const loginWithGoogle = useCallback(async (idToken: string) => {
    try {
      const response = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Đăng nhập Google thất bại')
      }

      const data = await response.json()
      
      setToken(data.accessToken)
      setUser(data.nguoiDung)
      localStorage.setItem('accessToken', data.accessToken)
      localStorage.setItem('user', JSON.stringify(data.nguoiDung))
      
    } catch (error) {
      console.error('Google login error:', error)
      throw error
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      if (token) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
      }
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      // Clear state and localStorage regardless of API call result
      setUser(null)
      setToken(null)
      localStorage.removeItem('accessToken')
      localStorage.removeItem('user')
    }
  }, [token])

  const register = useCallback(async (data: RegisterData) => {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Đăng ký thất bại')
      }

      return await response.json()
      
    } catch (error) {
      console.error('Register error:', error)
      throw error
    }
  }, [])

  // Son - UC013: user chỉ được lưu lúc đăng nhập, nên sửa hồ sơ xong phải cập nhật lại
  // để form đặt lịch, Navbar hiện họ tên mới
  const capNhatThongTinUser = useCallback((thongTin: Partial<Pick<User, 'hoTen'>>) => {
    setUser((cu) => {
      if (!cu) return cu
      const moi = { ...cu, ...thongTin }
      localStorage.setItem('user', JSON.stringify(moi))
      return moi
    })
  }, [])

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      token,
      isAuthenticated: !!user,
      login,
      loginWithGoogle,
      logout,
      register,
      capNhatThongTinUser,
      isLoading,
      authModalOpen,
      authModalMode,
      authModalOptions,
      openAuthModal,
      closeAuthModal,
      switchAuthModalMode,
    }),
    [
      user,
      token,
      login,
      loginWithGoogle,
      logout,
      register,
      capNhatThongTinUser,
      isLoading,
      authModalOpen,
      authModalMode,
      authModalOptions,
      openAuthModal,
      closeAuthModal,
      switchAuthModalMode,
    ]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
