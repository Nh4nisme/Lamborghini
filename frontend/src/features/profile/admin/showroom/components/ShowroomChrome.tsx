export function ShowroomPageHeader({ detail = false }: { detail?: boolean }) {
  return (
    <header>
      <p className="text-xs font-semibold leading-4 tracking-[0.08em] text-lambo-primary">ADMIN / PRIVATE AREA</p>
      <h1 className="mt-[14px] font-barlow text-[40px] font-bold leading-[52px] text-lambo-secondary sm:text-5xl">
        {detail ? 'THÔNG TIN SHOWROOM' : 'HỆ THỐNG SHOWROOM'}
      </h1>
      <p className="mt-3 text-base leading-6 text-lambo-hover">
        Lamborghini · Không gian quản lý dành riêng cho ADMIN.
      </p>
    </header>
  )
}

export function ShowroomPageFooter() {
  return (
    <footer className="mt-12 flex flex-wrap justify-between gap-3 text-xs">
      <span className="font-semibold tracking-[0.08em] text-lambo-primary">AUTOMOBILI LAMBORGHINI</span>
      <span className="text-lambo-hover">VIỆT NAM / VI &nbsp; • &nbsp; Dữ liệu minh họa</span>
    </footer>
  )
}
