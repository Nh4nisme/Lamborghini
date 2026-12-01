import { ArrowUpRight } from 'lucide-react'
import type { AdminShowroom } from '../types.ts'

export function ShowroomCard({ showroom, onEdit }: { showroom: AdminShowroom; onEdit: () => void }) {
  return (
    <article className="border-2 border-lambo-primary bg-lambo-tertiary p-4 sm:p-5">
      <p className="text-xs font-semibold leading-4 tracking-[0.08em] text-lambo-primary">
        {showroom.code} / {showroom.status.toLocaleUpperCase('vi')}
      </p>
      <h2 className="mt-3 font-barlow text-2xl font-semibold leading-7 text-lambo-secondary sm:text-[26px] sm:leading-7">
        {showroom.name
          .replace('LAMBORGHINI ', 'LAMBORGHINI\n')
          .split('\n')
          .map((line, index) => (
            <span key={line}>
              {index > 0 && <br />}
              {line}
            </span>
          ))}
      </h2>
      <p className="mt-3 text-xs leading-[18px] text-lambo-secondary/80">
        Khu vực {showroom.city}, {showroom.country}.
        <br />
        {showroom.address}
      </p>
      <p className="mt-3 text-xs leading-4 text-lambo-hover">Tư vấn xe · Cá nhân hóa · Dịch vụ</p>
      <button
        type="button"
        onClick={onEdit}
        className="mt-3 inline-flex h-9 items-center gap-2 border border-lambo-primary px-4 text-xs font-semibold tracking-[0.04em] text-lambo-secondary transition-colors hover:bg-lambo-primary hover:text-lambo-bold-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lambo-hover"
      >
        CẬP NHẬT SHOWROOM <ArrowUpRight size={15} aria-hidden="true" />
      </button>
    </article>
  )
}
