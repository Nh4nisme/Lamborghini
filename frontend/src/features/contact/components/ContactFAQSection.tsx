import { Eyebrow, FAQAccordion, SectionHeading } from '../../../components/ui'
import { faqs } from '../data'

export function ContactFAQSection() {
  return (
    <section data-node-id="8:48224" className="mx-auto max-w-[1440px] px-6 py-20 lg:px-[120px]">
      <Eyebrow>Trước khi bắt đầu</Eyebrow>
      <SectionHeading className="mt-4">Một số câu hỏi thường gặp.</SectionHeading>
      <FAQAccordion items={faqs} defaultOpenIndex={0} className="mt-12" />
    </section>
  )
}
