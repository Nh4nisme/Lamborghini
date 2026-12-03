import { SectionHeader } from './SectionHeader'
import { TeamMemberCard } from './TeamMemberCard'
import { InfoBanner } from '../../../components/sections'

const coreContributors = [
  { number: '01', caption: 'Định hướng sáng tạo' },
  { number: '02', caption: 'Thiết kế trải nghiệm', detail: 'Định hình trải nghiệm,\nluồng tương tác và bố cục.' },
  { number: '03', caption: 'Thiết kế thị giác', detail: 'Hoàn thiện giao diện\nvà hệ thống nhận diện.' },
]

const shoutoutMembers = ['04', '05', '06', '07', '08', '09']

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
          <p className="text-[28px] leading-8 font-semibold uppercase text-lambo-secondary font-barlow">
            Ba thành viên chủ chốt đang trực tiếp dẫn dắt quá trình phát triển.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {coreContributors.map((member) => (
            <TeamMemberCard
              key={member.number}
              number={member.number}
              caption={member.caption}
              detail={member.detail}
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
          <p className="text-[28px] leading-8 font-semibold uppercase text-lambo-secondary font-barlow">
            Chín thành viên. Một hành trình chung. Lời tri ân đến toàn thể đội ngũ.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {shoutoutMembers.map((number) => (
            <TeamMemberCard
              key={number}
              number={number}
              caption=""
              variant="shoutout"
            />
          ))}
        </div>
      </div>

      <InfoBanner
        primaryText="Chân dung minh họa và vai trò mẫu. Nhãn thành viên là thông tin tạm thời cho đội ngũ hoàn chỉnh."
        secondaryText="TINH HOA CÁ NHÂN. KHÁT VỌNG CHUNG."
      />
    </section>
  )
}
