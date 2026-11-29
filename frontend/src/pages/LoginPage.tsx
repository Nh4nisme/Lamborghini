import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthHeading, AuthLayout } from '../components/auth/AuthLayout'
import { Checkbox, EmailField, PasswordField, PrimaryButton } from '../components/auth/Fields'

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  )
}

export default function LoginPage() {
  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    // TODO: kết nối API đăng nhập
  }

  return (
    <AuthLayout headline={['WELCOME', 'TO YOUR WORLD.']} overline="LAMBORGHINI / EXCLUSIVE ACCESS">
      <AuthHeading overline="PRIVATE AREA / SIGN IN" title="Chào mừng trở lại" subtitle="Đăng nhập để tiếp tục hành trình Lamborghini." />
      <form onSubmit={handleSubmit} className="mt-20 flex flex-col gap-6">
        <EmailField label="Email" name="email" placeholder="Nhập địa chỉ email" required autoComplete="email" />
        <PasswordField label="Mật khẩu" name="password" placeholder="Nhập mật khẩu" required autoComplete="current-password" />
        <div className="flex items-center justify-between">
          <Checkbox name="remember" label="Duy trì đăng nhập" />
          <a href="#" className="text-sm font-medium tracking-[0.01em] text-lambo-hover transition-colors hover:text-lambo-primary active:text-lambo-pressed">
            Quên mật khẩu?
          </a>
        </div>
        <PrimaryButton type="submit" className="mt-2">Đăng nhập</PrimaryButton>
      </form>
      <div className="relative my-6 flex items-center justify-center">
        <div className="absolute inset-x-0 top-1/2 h-px bg-lambo-pressed/60" />
        <span className="relative bg-lambo-bold-black px-5 text-sm font-medium tracking-[0.01em] text-lambo-hover">Hoặc</span>
      </div>
      <button
        type="button"
        className="flex h-12 w-full items-center justify-center gap-3 border border-lambo-primary bg-lambo-bold-black text-sm font-medium text-lambo-secondary transition-colors hover:bg-lambo-primary hover:text-lambo-bold-black active:bg-lambo-pressed"
      >
        <GoogleIcon />
        Đăng nhập bằng Google
      </button>
      <p className="mt-8 text-sm font-medium tracking-[0.01em] text-lambo-secondary">
        Chưa có tài khoản?{' '}
        <Link to="/register" className="transition-colors hover:text-lambo-primary">Đăng ký →</Link>
      </p>
      <p className="mt-12 text-sm leading-5 text-lambo-hover">
        Dành cho nhân viên &amp; quản trị viên
        <br />
        Chọn vai trò phù hợp và dùng email được cấp.
      </p>
    </AuthLayout>
  )
}
