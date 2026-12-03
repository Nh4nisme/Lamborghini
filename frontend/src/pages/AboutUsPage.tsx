import { HeroSection, TeamSection } from '../features/about-us'

export default function AboutUsPage() {
  return (
    <>
      <HeroSection
        eyebrow="VỀ CHÚNG TÔI / ĐỘI NGŨ PHÁT TRIỂN WEB"
        subtitle="Chúng tôi là 8Threads, đội ngũ đứng sau trải nghiệm website này. Chúng tôi kết hợp thiết kế, lập trình và sự tỉ mỉ đến từng chi tiết thành một tầm nhìn thống nhất."
        disclaimer="Một dự án nghiên cứu thiết kế website độc lập, lấy cảm hứng từ thế giới Lamborghini."
        backgroundImage="/Images/about-us/design-atelier.png"
      />

      <TeamSection />
    </>
  )
}
