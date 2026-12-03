interface TeamMemberCardProps {
  number: string
  caption: string
  detail?: string
  variant: 'core' | 'shoutout'
}

export function TeamMemberCard({ number, caption, detail, variant }: TeamMemberCardProps) {
  if (variant === 'shoutout') {
    return (
      <article className="bg-lambo-dark-light border border-[#1a1a1a] hover:border-lambo-primary/50 transition-colors flex flex-col min-h-[276px]">
        <div className="h-48" aria-hidden="true" />
        <div className="px-3.5 pt-3.5 pb-4">
          <div className="text-xs font-semibold tracking-[0.08em] text-lambo-primary uppercase mb-6 font-[Barlow,sans-serif]">
            ĐỘI NGŨ / {number}
          </div>
          <h3 className="text-[22px] leading-8 font-semibold uppercase text-white font-barlow">
            THÀNH VIÊN {number}
          </h3>
        </div>
      </article>
    )
  }

  return (
    <article className="bg-lambo-dark-light border border-[#1a1a1a] hover:border-lambo-primary/50 transition-colors flex flex-col min-h-[672px]">
      <div className="h-[440px]" aria-hidden="true" />
      <div className="flex-1 border-t border-[#1a1a1a] px-6 pt-6 pb-8">
        <div className="text-xs font-semibold tracking-[0.08em] text-lambo-primary uppercase mb-[14px] font-[Barlow,sans-serif]">
          {number} / THÀNH VIÊN NÒNG CỐT
        </div>
        <h3 className="text-[32px] leading-8 font-semibold uppercase text-white font-barlow">
          THÀNH VIÊN {number}
        </h3>
        <p className="mt-6 text-sm leading-5 text-[#e5e5e5] font-[Barlow,sans-serif]">
          {caption}
        </p>
        {detail && (
          <p className="mt-8 text-sm leading-5 text-[#a3a3a3] whitespace-pre-line font-[Barlow,sans-serif]">
            {detail}
          </p>
        )}
      </div>
    </article>
  )
}
