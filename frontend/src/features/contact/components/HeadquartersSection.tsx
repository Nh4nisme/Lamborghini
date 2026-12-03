import { Eyebrow, SectionHeading } from '../../../components/ui'

export function HeadquartersSection() {
  return (
    <section data-node-id="8:48190" className="bg-lambo-dark border-y border-[#1a1a1a] py-20">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-[120px]">
        <Eyebrow>Automobili Lamborghini / Thông tin trụ sở chính</Eyebrow>
        <SectionHeading className="mt-4">Sant&apos;Agata Bolognese.</SectionHeading>
        <p className="mt-6 text-lg leading-7 text-[#e5e5e5]">
          Via Modena 12
          <br />
          40019 Sant&apos;Agata Bolognese (BO), Ý
          <br />
          +39 051 9597611
        </p>
        <p className="mt-6 text-sm leading-5 text-[#a3a3a3]">
          Thông tin trụ sở chính được hiển thị nhằm mục đích tham khảo trong dự án nghiên cứu thiết kế độc lập này.
        </p>
      </div>
    </section>
  )
}
