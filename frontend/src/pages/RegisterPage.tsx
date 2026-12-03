import { useState, useEffect, useRef } from 'react'
import type { FormEvent } from 'react'
import { AuthHeading } from '../components/auth/AuthLayout'
import { Checkbox, EmailField, PasswordField, PrimaryButton, SelectField, TextField } from '../components/auth/Fields'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{12,}$/

interface RegisterFormProps {
  onSwitchToLogin: () => void
}

export function RegisterForm({ onSwitchToLogin }: RegisterFormProps) {
  const { register } = useAuth()
  const toast = useToast()
  const switchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    return () => {
      if (switchTimerRef.current) clearTimeout(switchTimerRef.current)
    }
  }, [])
  
  // Email verification state
  const [emailToVerify, setEmailToVerify] = useState('')
  const [verificationStep, setVerificationStep] = useState<'form' | 'code' | 'verified'>('form')
  const [verificationCode, setVerificationCode] = useState('')
  const [verificationToken, setVerificationToken] = useState('')

  async function handleSendCode() {
    if (!emailToVerify) {
      setError('Vui lòng nhập email')
      return
    }
    
    setError('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/auth/email-verification/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailToVerify })
      })

      if (!response.ok) {
        const err = await response.json()
        throw new Error(err.message || 'Gửi mã thất bại')
      }

      setVerificationStep('code')
      setSuccess('Mã xác thực đã được gửi đến email của bạn')
      toast.info('Mã xác thực đã được gửi đến email của bạn')
    } catch (err: any) {
      setError(err.message)
      toast.error(err.message || 'Gửi mã thất bại')
    } finally {
      setIsLoading(false)
    }
  }

  async function handleVerifyCode() {
    if (!verificationCode) {
      setError('Vui lòng nhập mã xác thực')
      return
    }

    setError('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/auth/email-verification/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailToVerify, code: verificationCode })
      })

      if (!response.ok) {
        const err = await response.json()
        throw new Error(err.message || 'Xác thực thất bại')
      }

      const data = await response.json()
      setVerificationToken(data.verifycationToken)
      setVerificationStep('verified')
      setSuccess('Email đã được xác thực thành công!')
      setError('')
      toast.success('Email đã được xác thực thành công!')
    } catch (err: any) {
      setError(err.message)
      toast.error(err.message || 'Xác thực thất bại')
    } finally {
      setIsLoading(false)
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    
    if (verificationStep !== 'verified') {
      setError('Vui lòng xác thực email trước khi đăng ký')
      return
    }

    const data = new FormData(e.currentTarget)
    const next: Record<string, string> = {}
    const password = String(data.get('password') ?? '')
    
    if (!PASSWORD_RULE.test(password)) {
      next.password = 'Tối thiểu 12 ký tự, gồm chữ hoa, chữ thường và số.'
    }
    if (password !== data.get('confirmPassword')) {
      next.confirmPassword = 'Mật khẩu xác nhận không khớp.'
    }
    
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setError('')
    setIsLoading(true)

    try {
      await register({
        ho: String(data.get('lastName') ?? ''),
        ten: String(data.get('firstName') ?? ''),
        email: emailToVerify,
        sdt: String(data.get('phone') ?? ''),
        quocGia: String(data.get('country') ?? 'Vietnam'),
        matKhau: password,
        xacNhanMatKhau: String(data.get('confirmPassword') ?? ''),
        emailVerificationToken: verificationToken
      })
      
      setSuccess('Đăng ký thành công! Đang chuyển sang đăng nhập...')
      toast.success('Đăng ký tài khoản thành công! Vui lòng đăng nhập.', 'Chào mừng thành viên mới')
      switchTimerRef.current = setTimeout(() => onSwitchToLogin(), 1800)
    } catch (err: any) {
      setError(err.message || 'Đăng ký thất bại')
      toast.error(err.message || 'Đăng ký thất bại')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <AuthHeading overline="PRIVATE AREA / CUSTOMER" title="Tạo tài khoản" subtitle="Lưu cấu hình xe và quản lý trải nghiệm của bạn." />
      
      {error && (
        <div className="mt-6 p-4 bg-red-500/10 border border-red-500/30 rounded text-red-400 text-sm">
          {error}
        </div>
      )}
      
      {success && (
        <div className="mt-6 p-4 bg-green-500/10 border border-green-500/30 rounded text-green-400 text-sm">
          {success}
        </div>
      )}

      {/* Email Verification Section */}
      {verificationStep !== 'verified' && (
        <div className="mt-8 p-6 bg-lambo-tertiary/20 border border-lambo-primary/20 rounded">
          <h3 className="text-sm font-semibold text-lambo-primary uppercase tracking-wider mb-4">
            Xác thực Email
          </h3>
          
          {verificationStep === 'form' && (
            <div className="space-y-4">
              <EmailField 
                label="Email" 
                name="verify-email" 
                placeholder="Nhập email để xác thực"
                value={emailToVerify}
                onChange={(e: any) => setEmailToVerify(e.target.value)}
                required 
              />
              <PrimaryButton type="button" onClick={handleSendCode} disabled={isLoading || !emailToVerify}>
                {isLoading ? 'Đang gửi...' : 'Gửi mã xác thực'}
              </PrimaryButton>
            </div>
          )}
          
          {verificationStep === 'code' && (
            <div className="space-y-4">
              <p className="text-sm text-lambo-hover">Mã xác thực đã được gửi đến: <span className="text-lambo-secondary">{emailToVerify}</span></p>
              <TextField 
                label="Mã xác thực" 
                name="verify-code" 
                placeholder="Nhập mã 6 số"
                value={verificationCode}
                onChange={(e: any) => setVerificationCode(e.target.value)}
                required 
              />
              <div className="flex gap-3">
                <PrimaryButton type="button" onClick={handleVerifyCode} disabled={isLoading || !verificationCode}>
                  {isLoading ? 'Đang xác thực...' : 'Xác thực'}
                </PrimaryButton>
                <button 
                  type="button"
                  onClick={() => setVerificationStep('form')}
                  className="px-6 py-3 border border-lambo-primary/30 text-lambo-secondary hover:border-lambo-primary transition-colors"
                >
                  Thay đổi email
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {verificationStep === 'verified' && (
        <div className="mt-6 p-4 bg-green-500/10 border border-green-500/30 rounded flex items-center gap-3">
          <span className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white text-sm">✓</span>
          <span className="text-green-400 text-sm">Email {emailToVerify} đã được xác thực</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate={false} className={`${verificationStep === 'verified' ? 'mt-8' : 'mt-12'} flex flex-col gap-6`}>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <TextField label="Họ" name="lastName" placeholder="Nguyễn" required autoComplete="family-name" disabled={verificationStep !== 'verified'} />
          <TextField label="Tên" name="firstName" placeholder="Minh Anh" required autoComplete="given-name" disabled={verificationStep !== 'verified'} />
        </div>
        
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <TextField label="Số điện thoại" name="phone" type="tel" placeholder="+84 912 345 678" required autoComplete="tel" disabled={verificationStep !== 'verified'} />
          <SelectField label="Country / Region" name="country" defaultValue="Vietnam" required disabled={verificationStep !== 'verified'}>
            <option value="Vietnam">Vietnam</option>
            <option value="United States">United States</option>
            <option value="United Kingdom">United Kingdom</option>
            <option value="Japan">Japan</option>
            <option value="Singapore">Singapore</option>
            <option value="Thailand">Thailand</option>
            <option value="Malaysia">Malaysia</option>
            <option value="Indonesia">Indonesia</option>
            <option value="Philippines">Philippines</option>
            <option value="Australia">Australia</option>
            <option value="China">China</option>
            <option value="South Korea">South Korea</option>
            <option value="Hong Kong">Hong Kong</option>
            <option value="Taiwan">Taiwan</option>
            <option value="India">India</option>
            <option value="United Arab Emirates">United Arab Emirates</option>
            <option value="Saudi Arabia">Saudi Arabia</option>
            <option value="Qatar">Qatar</option>
            <option value="Kuwait">Kuwait</option>
            <option value="Germany">Germany</option>
            <option value="France">France</option>
            <option value="Italy">Italy</option>
            <option value="Switzerland">Switzerland</option>
            <option value="Netherlands">Netherlands</option>
            <option value="Belgium">Belgium</option>
            <option value="Austria">Austria</option>
            <option value="Spain">Spain</option>
            <option value="Portugal">Portugal</option>
            <option value="Sweden">Sweden</option>
            <option value="Norway">Norway</option>
            <option value="Denmark">Denmark</option>
            <option value="Finland">Finland</option>
            <option value="Poland">Poland</option>
            <option value="Czech Republic">Czech Republic</option>
            <option value="Russia">Russia</option>
            <option value="Canada">Canada</option>
            <option value="Mexico">Mexico</option>
            <option value="Brazil">Brazil</option>
            <option value="Argentina">Argentina</option>
            <option value="Chile">Chile</option>
            <option value="Colombia">Colombia</option>
            <option value="South Africa">South Africa</option>
            <option value="Egypt">Egypt</option>
            <option value="Morocco">Morocco</option>
            <option value="Turkey">Turkey</option>
            <option value="Israel">Israel</option>
            <option value="New Zealand">New Zealand</option>
            <option value="Other">Other</option>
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
          disabled={verificationStep !== 'verified'}
        />
        
        <PasswordField
          label="Xác nhận mật khẩu"
          name="confirmPassword"
          placeholder="Nhập lại mật khẩu"
          error={errors.confirmPassword}
          required
          autoComplete="new-password"
          disabled={verificationStep !== 'verified'}
        />
        
        <div className="flex flex-col gap-6">
          <Checkbox name="terms" required label="Tôi đồng ý Điều khoản & Chính sách bảo mật. *" disabled={verificationStep !== 'verified'} />
          <Checkbox name="newsletter" label="Nhận thông tin và sự kiện Lamborghini." disabled={verificationStep !== 'verified'} />
        </div>
        
        <PrimaryButton type="submit" disabled={isLoading || verificationStep !== 'verified'}>
          {isLoading ? 'Đang xử lý...' : 'Tạo tài khoản'}
        </PrimaryButton>
      </form>
      
      <p className="mt-8 text-sm font-medium tracking-[0.01em] text-lambo-secondary">
        Đã có tài khoản?{' '}
        <button type="button" onClick={onSwitchToLogin} className="transition-colors hover:text-lambo-primary">
          Đăng nhập →
        </button>
      </p>
      <p className="mt-6 text-sm text-lambo-hover">Dealer và Admin sử dụng tài khoản do quản trị viên cấp.</p>
    </>
  )
}
