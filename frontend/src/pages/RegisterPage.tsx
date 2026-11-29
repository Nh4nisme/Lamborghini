import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthHeading, AuthLayout } from '../components/auth/AuthLayout'
import { Checkbox, EmailField, PasswordField, PrimaryButton, SelectField, TextField } from '../components/auth/Fields'

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{12,}$/

export default function RegisterPage() {
  const [errors, setErrors] = useState<Record<string, string>>({})

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const next: Record<string, string> = {}
    const password = String(data.get('password') ?? '')
    if (!PASSWORD_RULE.test(password)) next.password = 'Tối thiểu 12 ký tự, gồm chữ hoa, chữ thường và số.'
    if (password !== data.get('confirmPassword')) next.confirmPassword = 'Mật khẩu xác nhận không khớp.'
    setErrors(next)
    if (Object.keys(next).length > 0) return
    // TODO: kết nối API đăng ký
  }

  return (
    <AuthLayout headline={['YOUR WORLD.', 'YOUR LEGACY.']} overline="LAMBORGHINI / EXCLUSIVE ACCESS">
      <AuthHeading overline="PRIVATE AREA / CUSTOMER" title="Tạo tài khoản" subtitle="Lưu cấu hình xe và quản lý trải nghiệm của bạn." />
      <form onSubmit={handleSubmit} noValidate={false} className="mt-12 flex flex-col gap-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <TextField label="Họ" name="lastName" placeholder="Nguyễn" required autoComplete="family-name" />
          <TextField label="Tên" name="firstName" placeholder="Minh Anh" required autoComplete="given-name" />
        </div>
        <EmailField label="Email" name="email" placeholder="minhanh@email.com" required autoComplete="email" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <TextField label="Số điện thoại" name="phone" type="tel" placeholder="+84 912 345 678" required autoComplete="tel" />
          <SelectField label="Quốc gia / Khu vực" name="country" defaultValue="VN" required>
            <option value="VN">Việt Nam</option>
            <option value="US">United States</option>
            <option value="JP">Japan</option>
            <option value="SG">Singapore</option>
            <option value="TH">Thailand</option>
          </SelectField>
        </div>
        <PasswordField
          label="Mật khẩu"
          name="password"
          placeholder="Tạo mật khẩu"
          hint="Tối thiểu 12 ký tự, gồm chữ hoa, chữ thường và số."
          error={errors.password}
          required
          autoComplete="new-password"
        />
        <PasswordField
          label="Xác nhận mật khẩu"
          name="confirmPassword"
          placeholder="Nhập lại mật khẩu"
          error={errors.confirmPassword}
          required
          autoComplete="new-password"
        />
        <div className="flex flex-col gap-6">
          <Checkbox name="terms" required label="Tôi đồng ý Điều khoản & Chính sách bảo mật. *" />
          <Checkbox name="newsletter" label="Nhận thông tin và sự kiện Lamborghini." />
        </div>
        <PrimaryButton type="submit">Tạo tài khoản</PrimaryButton>
      </form>
      <p className="mt-8 text-sm font-medium tracking-[0.01em] text-lambo-secondary">
        Đã có tài khoản?{' '}
        <Link to="/login" className="transition-colors hover:text-lambo-primary">Đăng nhập →</Link>
      </p>
      <p className="mt-8 text-sm text-lambo-hover">Dealer và Admin sử dụng tài khoản do quản trị viên cấp.</p>
    </AuthLayout>
  )
}
