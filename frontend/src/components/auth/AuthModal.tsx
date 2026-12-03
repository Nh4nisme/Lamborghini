import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
import showroomImg from '../../assets/auth-showroom.png'
import { useAuth } from '../../contexts/AuthContext'
import { LoginForm } from '../../pages/LoginPage'
import { RegisterForm } from '../../pages/RegisterPage'

const STEPS = ['01 / CẤU HÌNH CỦA BẠN', '02 / TRẢI NGHIỆM CÁ NHÂN', '03 / KẾT NỐI SHOWROOM']

export function AuthModal() {
  const { authModalOpen, authModalMode, authModalOptions, closeAuthModal, switchAuthModalMode } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!authModalOpen) return

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAuthModal()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [authModalOpen, closeAuthModal])

  if (!authModalOpen) return null

  const isLogin = authModalMode === 'login'
  const headline: [string, string] = isLogin ? ['WELCOME', 'TO YOUR WORLD.'] : ['YOUR WORLD.', 'YOUR LEGACY.']

  const handleLoginSuccess = () => {
    const { stayOnPage, redirectTo } = authModalOptions
    closeAuthModal()
    if (!stayOnPage) {
      navigate(redirectTo || '/my-space')
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-6"
      onClick={closeAuthModal}
      role="dialog"
      aria-modal="true"
      aria-label={isLogin ? 'Đăng nhập' : 'Đăng ký'}
    >
      <div
        className="relative grid w-full max-w-5xl overflow-hidden border border-[#2a2a2a] bg-lambo-bold-black font-['Barlow',sans-serif] shadow-2xl lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeAuthModal}
          aria-label="Đóng hộp thoại"
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center border border-[#2a2a2a] bg-lambo-bold-black/90 text-lambo-hover transition-colors hover:border-lambo-primary hover:text-lambo-primary"
        >
          <X className="h-4 w-4" />
        </button>

        <aside className="relative hidden overflow-hidden lg:block">
          <img src={showroomImg} alt="Showroom Lamborghini" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-lambo-bold-black/50 via-lambo-bold-black/20 to-lambo-bold-black/80" />
          <div className="relative flex h-full flex-col justify-between p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-lambo-primary">
              LAMBORGHINI / EXCLUSIVE ACCESS
            </p>
            <div>
              <h1 className="font-['Barlow_Condensed',sans-serif] text-5xl font-bold uppercase leading-[48px] tracking-[-0.01em] text-lambo-secondary">
                {headline[0]}
                <br />
                {headline[1]}
              </h1>
              <p className="mt-6 text-base leading-6 text-lambo-secondary/90">
                Không chỉ là một chiếc xe.
                <br />
                Đó là dấu ấn của chính bạn.
              </p>
            </div>
            <div>
              <ul className="space-y-3 text-xs font-medium tracking-[0.02em] text-lambo-hover">
                {STEPS.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.08em] text-lambo-primary">
                AUTOMOBILI LAMBORGHINI · VIỆT NAM
              </p>
            </div>
          </div>
        </aside>

        <div className="max-h-[85vh] overflow-y-auto px-6 py-8 sm:px-10 sm:py-10">
          {isLogin ? (
            <LoginForm
              onSuccess={handleLoginSuccess}
              onSwitchToRegister={() => switchAuthModalMode('register')}
            />
          ) : (
            <RegisterForm
              onSwitchToLogin={() => switchAuthModalMode('login')}
            />
          )}
        </div>
      </div>
    </div>
  )
}
