import type { ReactNode } from 'react'
import showroomImg from '../../assets/auth-showroom.png'

interface AuthLayoutProps {
  headline: [string, string]
  overline: string
  children: ReactNode
}

const STEPS = ['01 / CẤU HÌNH CỦA BẠN', '02 / TRẢI NGHIỆM CÁ NHÂN', '03 / KẾT NỐI SHOWROOM']

export function AuthLayout({ headline, overline, children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-lambo-bold-black font-['Barlow',sans-serif] lg:grid lg:grid-cols-[minmax(0,672fr)_minmax(0,768fr)]">
      <aside className="relative hidden overflow-hidden lg:block">
        <img src={showroomImg} alt="Showroom Lamborghini" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-lambo-bold-black/40 via-lambo-bold-black/10 to-lambo-bold-black/60" />
        <div className="relative flex h-full min-h-screen flex-col justify-between p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-lambo-primary">
            {overline}
          </p>
          <div className="-mt-40">
            <h1 className="font-['Barlow_Condensed',sans-serif] text-[64px] font-bold uppercase leading-[64px] tracking-[-0.01em] text-lambo-secondary">
              {headline[0]}
              <br />
              {headline[1]}
            </h1>
            <p className="mt-16 text-lg leading-7 text-lambo-secondary">
              Không chỉ là một chiếc xe.
              <br />
              Đó là dấu ấn của chính bạn.
            </p>
          </div>
          <div>
            <ul className="space-y-5 text-sm font-medium tracking-[0.01em] text-lambo-hover">
              {STEPS.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <p className="mt-14 text-xs font-semibold uppercase tracking-[0.08em] text-lambo-primary">
              AUTOMOBILI LAMBORGHINI · VIỆT NAM
            </p>
          </div>
        </div>
      </aside>
      <main className="flex items-center justify-center px-6 py-12 sm:px-12 lg:px-[88px]">
        <div className="w-full max-w-[592px]">{children}</div>
      </main>
    </div>
  )
}

export function AuthHeading({ overline, title, subtitle }: { overline: string; title: string; subtitle: string }) {
  return (
    <header>
      <p className="text-xs font-semibold uppercase tracking-[0.08em] text-lambo-primary">{overline}</p>
      <h2 className="mt-4 font-['Barlow_Condensed',sans-serif] text-5xl font-bold uppercase leading-[52px] text-lambo-secondary">
        {title}
      </h2>
      <p className="mt-4 text-base leading-6 text-lambo-hover">{subtitle}</p>
    </header>
  )
}
