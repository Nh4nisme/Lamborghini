import { SectionHeader } from './SectionHeader'
import { TeamMemberCard, type TeamMember } from './TeamMemberCard'
import { InfoBanner } from '../../../components/sections'

const coreContributors: TeamMember[] = [
  {
    number: '01',
    name: 'Nguyễn Hửu Nhân',
    initials: 'HN',
    image: '/Images/about-us/nguyen-huu-nhan.jpg',
    nickname: 'Chủ công tuyến đầu',
    bio: 'Chốt hạ mọi pha lên bóng từ Swingman Hữu Tiến — bộ đôi ăn ý trên mọi mặt trận.',
    caption: 'Định hướng & Kiến trúc dự án',
    detail: 'Điều phối chính,\ngiữ nhịp toàn bộ trải nghiệm web.',
  },
  {
    number: '02',
    name: 'Nguyễn Hữu Tiến',
    initials: 'HT',
    image: '/Images/about-us/nguyen-huu-tien.jpg',
    nickname: 'Swingman của Hửu Nhân',
    bio: 'Chuyền bóng là ghi điểm — cặp bài trùng gánh kèo cùng Hửu Nhân trên mọi mặt trận.',
    caption: 'Swingman của Hửu Nhân',
    detail: 'Bắt nhịp linh hoạt,\ncân từ giao diện đến luồng xử lý.',
  },
  {
    number: '03',
    name: 'Nguyễn Hoàng Sơn',
    initials: 'HS',
    image: '/Images/about-us/nguyen-hoang-son.jpg',
    nickname: 'Hậu phương vững chắc',
    bio: 'Hoàn thiện các chi tiết phía sau để trải nghiệm website luôn mượt mà.',
    caption: 'Thành viên nòng cốt',
    detail: 'Âm thầm phía sau,\nhoàn thiện từng chi tiết cuối cùng.',
  },
]

const shoutoutMembers: TeamMember[] = [
  {
    number: '04',
    name: 'Quách Ngọc Long',
    initials: 'NL',
    image: '/Images/about-us/quach-ngoc-long.jpg',
    nickname: 'Nửa kia Duo Dynamic',
    bio: 'Song kiếm hợp bích cùng Đại bàng chủ Tiến Đạt trên mọi đường đua.',
  },
  {
    number: '05',
    name: 'Nguyễn Bá Việt',
    initials: 'BV',
    image: '/Images/about-us/nguyen-ba-viet.jpg',
    nickname: 'Đội trưởng cánh Bá Việt',
    bio: 'Người nắm nhịp chiến thuật cùng Swingman Quốc Trung.',
  },
  {
    number: '06',
    name: 'Cao Quốc Trung',
    initials: 'QT',
    image: '/Images/about-us/cao-quoc-trung.jpg',
    nickname: 'Swingman của Bá Việt',
    bio: 'Cánh tay phải đắc lực của Bá Việt, luôn sẵn sàng tiếp ứng mọi lúc.',
  },
  {
    number: '07',
    name: 'Hoàng Trí Minh Tâm',
    initials: 'MT',
    image: '/Images/about-us/hoang-tri-minh-tam.jpg',
    nickname: 'Nhân tố bí ẩn',
    bio: 'Giữ lửa năng lượng và tinh thần đồng đội bền bỉ qua từng chặng.',
  },
  {
    number: '08',
    name: 'Hồ Vạn Thương',
    initials: 'VT',
    image: '/Images/about-us/ho-van-thuong.jpg',
    nickname: 'Sói cô độc',
    bio: 'Thỉnh thoảng mới lộ diện, nhưng luôn âm thầm đồng hành cùng 8Threads.',
  },
  {
    number: '09',
    name: 'Nguyễn Tiến Đạt',
    initials: 'TĐ',
    image: '/Images/about-us/nguyen-tien-dat.jpg',
    nickname: 'Đại bàng chủ',
    bio: 'Duo dynamic với Ngọc Long — tung cánh bay cao trên mọi mặt trận.',
  },
]

export function TeamSection() {
  return (
    <section aria-label="Gặp gỡ đội ngũ" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-0 pt-16">
      <SectionHeader
        eyebrow="01 / NHỮNG CON NGƯỜI ĐẰNG SAU TỪNG ĐIỂM ẢNH"
        title="GẶP GỠ ĐỘI NGŨ."
        badge="8THREADS / 09 THÀNH VIÊN"
      />

      <div className="mb-16">
        <div className="mb-10">
          <div className="text-xs font-semibold tracking-[0.08em] text-lambo-primary uppercase mb-2 font-[Barlow,sans-serif]">
            THÀNH VIÊN NÒNG CỐT
          </div>
          <p className="text-[28px] leading-8 font-semibold uppercase text-white font-barlow">
            Ba thành viên chủ chốt đang trực tiếp dẫn dắt quá trình phát triển.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {coreContributors.map((member) => (
            <TeamMemberCard
              key={member.number}
              member={member}
              variant="core"
            />
          ))}
        </div>
      </div>

      <div className="mb-14">
        <div className="mb-10">
          <div className="text-xs font-semibold tracking-[0.08em] text-lambo-primary uppercase mb-2 font-[Barlow,sans-serif]">
            TRI ÂN / TOÀN ĐỘI NGŨ
          </div>
          <p className="text-[28px] leading-8 font-semibold uppercase text-white font-barlow">
            Chín thành viên. Một hành trình chung. Lời tri ân đến toàn thể đội ngũ.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {shoutoutMembers.map((member) => (
            <TeamMemberCard
              key={member.number}
              member={member}
              variant="shoutout"
            />
          ))}
        </div>
      </div>

      <InfoBanner
        primaryText="Đội ngũ 8Threads — 9 cá tính, một dự án tâm huyết. Rê chuột vào từng chân dung để khám phá biệt danh."
        secondaryText="TINH HOA CÁ NHÂN. KHÁT VỌNG CHUNG."
      />
    </section>
  )
}
