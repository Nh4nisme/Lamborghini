export interface TeamMember {
  number: string
  name: string
  initials: string
  image?: string
  nickname: string
  bio: string
  caption?: string
  detail?: string
}

interface TeamMemberCardProps {
  member: TeamMember
  variant: 'core' | 'shoutout'
}

function PortraitPlaceholder({ initials, compact }: { initials: string; compact: boolean }) {
  return (
    <div className="relative w-full h-full bg-[#0c0c0c] overflow-hidden flex flex-col items-center justify-center select-none">
      {/* Subtle geometric diagonal grid */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'repeating-linear-gradient(135deg, rgba(216,160,22,0.22) 0px, rgba(216,160,22,0.22) 1px, transparent 1px, transparent 20px)',
        }}
      />
      <div
        className={`relative z-10 flex items-center justify-center rounded-full border border-lambo-primary/40 bg-lambo-primary/10 text-lambo-primary font-barlow font-semibold tracking-wider ${
          compact ? 'w-16 h-16 text-2xl' : 'w-28 h-28 text-5xl'
        }`}
      >
        {initials}
      </div>
      <span
        className={`relative z-10 mt-3 uppercase tracking-[0.18em] text-[#737373] font-[Barlow,sans-serif] ${
          compact ? 'text-[10px]' : 'text-xs'
        }`}
      >
        8THREADS // NO PHOTO
      </span>
    </div>
  )
}

function PortraitFlipCard({
  member,
  compact,
}: {
  member: TeamMember
  compact: boolean
}) {
  return (
    <div
      tabIndex={0}
      aria-label={`${member.name} — ${member.nickname}`}
      className={`flip-card-trigger flip-card-perspective w-full outline-none cursor-pointer ${
        compact ? 'h-48' : 'h-[440px]'
      }`}
    >
      <div className="flip-card-inner relative w-full h-full">
        {/* Front Face */}
        <div className="flip-card-face absolute inset-0 overflow-hidden bg-[#0a0a0a]">
          {member.image ? (
            <>
              <img
                src={member.image}
                alt={member.name}
                loading="lazy"
                className="w-full h-full object-cover object-[center_20%]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 to-transparent pointer-events-none"
              />
            </>
          ) : (
            <PortraitPlaceholder initials={member.initials} compact={compact} />
          )}
        </div>

        {/* Back Face */}
        <div
          className={`flip-card-face flip-card-back absolute inset-0 overflow-hidden bg-gradient-to-br from-[#161106] via-[#090909] to-[#1a1306] border border-lambo-primary/40 flex flex-col justify-between ${
            compact ? 'p-3.5' : 'p-7'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`font-semibold tracking-[0.12em] text-lambo-primary uppercase font-[Barlow,sans-serif] ${
                compact ? 'text-[10px]' : 'text-xs'
              }`}
            >
              8THREADS / {member.number}
            </span>
            <img
              src="/Images/about-us/8threads-white.png"
              alt=""
              aria-hidden="true"
              className={`opacity-60 object-contain ${compact ? 'h-3.5' : 'h-5'}`}
            />
          </div>

          <div className="my-auto">
            <div
              className={`uppercase tracking-[0.12em] text-lambo-secondary/80 font-[Barlow,sans-serif] ${
                compact ? 'text-[10px] mb-1' : 'text-xs mb-2'
              }`}
            >
              BIỆT DANH / VAI TRÒ
            </div>
            <h4
              className={`font-semibold uppercase text-lambo-primary font-barlow leading-tight ${
                compact ? 'text-lg mb-2' : 'text-3xl mb-4'
              }`}
            >
              {member.nickname}
            </h4>
            <p
              className={`text-[#e5e5e5] font-[Barlow,sans-serif] leading-relaxed ${
                compact ? 'text-xs line-clamp-4' : 'text-base'
              }`}
            >
              {member.bio}
            </p>
          </div>

          <div
            className={`border-t border-lambo-primary/20 pt-2 flex items-center justify-between text-[#a3a3a3] uppercase tracking-[0.1em] font-[Barlow,sans-serif] ${
              compact ? 'text-[9px]' : 'text-[11px]'
            }`}
          >
            <span>{member.name}</span>
            <span className="text-lambo-primary">#{member.number}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export function TeamMemberCard({ member, variant }: TeamMemberCardProps) {
  if (variant === 'shoutout') {
    return (
      <article className="bg-lambo-dark-light border border-[#1a1a1a] hover:border-lambo-primary/50 transition-colors flex flex-col min-h-[276px]">
        <PortraitFlipCard member={member} compact />
        <div className="px-3.5 pt-3.5 pb-4 border-t border-[#1a1a1a]">
          <div className="text-xs font-semibold tracking-[0.08em] text-lambo-primary uppercase mb-3 font-[Barlow,sans-serif]">
            {member.number}
          </div>
          <h3 className="text-[20px] leading-6 font-semibold uppercase text-white font-barlow">
            {member.name}
          </h3>
        </div>
      </article>
    )
  }

  return (
    <article className="bg-lambo-dark-light border border-[#1a1a1a] hover:border-lambo-primary/50 transition-colors flex flex-col min-h-[672px]">
      <PortraitFlipCard member={member} compact={false} />
      <div className="flex-1 border-t border-[#1a1a1a] px-6 pt-6 pb-8">
        <div className="text-xs font-semibold tracking-[0.08em] text-lambo-primary uppercase mb-[14px] font-[Barlow,sans-serif]">
          {member.number} / THÀNH VIÊN NÒNG CỐT
        </div>
        <h3 className="text-[32px] leading-8 font-semibold uppercase text-white font-barlow">
          {member.name}
        </h3>
        {member.caption && (
          <p className="mt-6 text-sm leading-5 text-[#e5e5e5] font-[Barlow,sans-serif]">
            {member.caption}
          </p>
        )}
        {member.detail && (
          <p className="mt-4 text-sm leading-5 text-[#a3a3a3] whitespace-pre-line font-[Barlow,sans-serif]">
            {member.detail}
          </p>
        )}
      </div>
    </article>
  )
}
