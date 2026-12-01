import { ArrowUpRight } from 'lucide-react'
import type { AdminShowroom } from '../types'

export function ShowroomCard({ showroom, onEdit }: { showroom: AdminShowroom; onEdit: () => void }) {
  const isInactive = showroom.status.toLowerCase().includes('ngưng') || showroom.status === 'NGUNG_HOAT_DONG' || showroom.status === 'Tạm ngưng'
  
  return (
    <article className={`relative border-2 bg-lambo-tertiary p-4 sm:p-5 h-full flex flex-col ${isInactive ? 'border-gray-500/50 opacity-80' : 'border-lambo-primary'}`}>
      {/* Badge ribbon chéo góc */}
      {isInactive && (
        <div className="absolute -right-1 -top-1 overflow-hidden w-24 h-24 pointer-events-none">
          <div className="absolute top-6 -right-8 w-32 bg-red-500 text-white text-[10px] font-bold tracking-wider text-center py-1 rotate-45 shadow-lg">
            NGƯNG
          </div>
        </div>
      )}
      
      <p className={`text-xs font-semibold leading-4 tracking-[0.08em] ${isInactive ? 'text-gray-400' : 'text-lambo-primary'}`}>
        {showroom.code} / {showroom.status.toLocaleUpperCase('vi')}
      </p>
      
      <h2 className={`mt-3 font-barlow text-2xl font-semibold leading-7 sm:text-[26px] sm:leading-7 ${isInactive ? 'text-gray-400' : 'text-lambo-secondary'}`}>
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
      
      <p className={`mt-3 text-xs leading-[18px] ${isInactive ? 'text-gray-500' : 'text-lambo-secondary/80'}`}>
        Khu vực {showroom.city}, {showroom.country}.
        <br />
        {showroom.address}
      </p>
      
      <p className={`mt-3 text-xs leading-4 ${isInactive ? 'text-gray-500' : 'text-lambo-hover'}`}>
        Tư vấn xe · Cá nhân hóa · Dịch vụ
      </p>

      {/* Thông tin Dealer và Yêu cầu */}
      <p className={`mt-4 text-xs font-semibold leading-4 tracking-[0.08em] ${isInactive ? 'text-gray-400' : 'text-lambo-primary'}`}>
        {String(showroom.dealers).padStart(2, '0')} DEALER &nbsp; / &nbsp; {showroom.requests} YÊU CẦU
      </p>
      
      <div className="mt-auto pt-4">
        <button
          type="button"
          onClick={onEdit}
          className={`w-full inline-flex h-10 items-center justify-center gap-2 border px-4 text-xs font-semibold tracking-[0.04em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
            isInactive
              ? 'border-gray-500 text-gray-400 hover:bg-gray-500/20 focus-visible:outline-gray-500'
              : 'border-lambo-primary text-lambo-secondary hover:bg-lambo-primary hover:text-lambo-bold-black focus-visible:outline-lambo-hover'
          }`}
        >
          CẬP NHẬT SHOWROOM <ArrowUpRight size={15} aria-hidden="true" />
        </button>
      </div>
    </article>
  )
}
