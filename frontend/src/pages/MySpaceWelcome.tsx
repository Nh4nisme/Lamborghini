export default function MySpaceWelcome() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold text-lambo-primary font-barlow uppercase tracking-wider mb-4">
          Welcome to My Space
        </h1>
        <p className="text-white/60 text-lg">
          Quản lý thông tin cá nhân và hoạt động của bạn
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-lambo-dark-light border border-[#1a1a1a] rounded-lg p-8 hover:border-lambo-primary/50 transition-all">
          <div className="w-12 h-12 bg-lambo-primary/20 rounded-lg flex items-center justify-center mb-4">
            <svg className="w-6 h-6 text-lambo-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-white mb-2 font-barlow uppercase">Lịch hẹn</h3>
          <p className="text-white/60 text-sm">
            Xem và quản lý các cuộc hẹn của bạn với showroom
          </p>
        </div>

        <div className="bg-lambo-dark-light border border-[#1a1a1a] rounded-lg p-8 hover:border-lambo-primary/50 transition-all">
          <div className="w-12 h-12 bg-lambo-primary/20 rounded-lg flex items-center justify-center mb-4">
            <svg className="w-6 h-6 text-lambo-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-white mb-2 font-barlow uppercase">Cấu hình xe</h3>
          <p className="text-white/60 text-sm">
            Lưu trữ và quản lý các cấu hình xe yêu thích của bạn
          </p>
        </div>

        <div className="bg-lambo-dark-light border border-[#1a1a1a] rounded-lg p-8 hover:border-lambo-primary/50 transition-all">
          <div className="w-12 h-12 bg-lambo-primary/20 rounded-lg flex items-center justify-center mb-4">
            <svg className="w-6 h-6 text-lambo-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-white mb-2 font-barlow uppercase">Chia sẻ</h3>
          <p className="text-white/60 text-sm">
            Xuất và chia sẻ cấu hình xe với bạn bè
          </p>
        </div>

        <div className="bg-lambo-dark-light border border-[#1a1a1a] rounded-lg p-8 hover:border-lambo-primary/50 transition-all">
          <div className="w-12 h-12 bg-lambo-primary/20 rounded-lg flex items-center justify-center mb-4">
            <svg className="w-6 h-6 text-lambo-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-white mb-2 font-barlow uppercase">Thông tin</h3>
          <p className="text-white/60 text-sm">
            Cập nhật thông tin cá nhân và tùy chỉnh tài khoản
          </p>
        </div>
      </div>

      <div className="mt-8 bg-gradient-to-r from-lambo-primary/10 to-transparent border-l-4 border-lambo-primary rounded-lg p-6">
        <h3 className="text-lambo-primary font-bold mb-2 uppercase tracking-wider text-sm">
          💡 Hướng dẫn
        </h3>
        <p className="text-white/70 text-sm">
          Sử dụng menu bên trái để điều hướng giữa các tính năng. Click vào nút toggle để ẩn/hiện sidebar.
        </p>
      </div>
    </div>
  )
}
