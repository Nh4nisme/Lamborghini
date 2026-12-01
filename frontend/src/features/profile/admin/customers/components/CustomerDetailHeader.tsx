export function CustomerDetailHeader() {
  return (
    <header>
      <p className="text-xs font-semibold leading-4 tracking-[0.08em] text-lambo-primary">
        ADMIN / PRIVATE AREA
      </p>
      <h1 className="mt-[14px] font-barlow text-[40px] font-bold leading-[1.08] text-lambo-secondary sm:text-5xl sm:leading-[52px]">
        HỒ SƠ CUSTOMER
      </h1>
      <p className="mt-3 text-base leading-6 text-lambo-hover">
        Lamborghini · Không gian quản lý dành riêng cho ADMIN.
      </p>
    </header>
  )
}

export function CustomerDetailFooter() {
  return (
    <footer className="mt-16 flex flex-wrap justify-between gap-3 text-xs leading-4">
      <span className="font-semibold tracking-[0.08em] text-lambo-primary">
        AUTOMOBILI LAMBORGHINI
      </span>
      <span className="text-lambo-hover sm:w-[352px]">
        VIỆT NAM / VI &nbsp; • &nbsp; © 2026 Lamborghini
      </span>
    </footer>
  )
}
