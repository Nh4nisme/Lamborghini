import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Share2, SlidersHorizontal } from 'lucide-react'
import { Button } from '../../../../../components/ui/Button'
import { Eyebrow } from '../../../../../components/ui/Eyebrow'
import { SectionHeading } from '../../../../../components/ui/SectionHeading'
import type { SavedConfigurationDTO } from '../types'
import { useSharedConfiguration, useXeConfigurator } from '../../../../configurator/hooks'
import { formatCurrency } from '../../../../configurator/utils/pricing'

interface SavedConfigurationCardProps {
    configuration: SavedConfigurationDTO
}

const formatDate = (isoDate: string) =>
    isoDate ? isoDate.slice(0, 10).split('-').reverse().join('/') : '—'

const getModelExteriorImage = (modelName?: string) => {
    if (!modelName) return ''
    const slug = modelName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .split(/\s+/)[0]
    if (!slug) return ''
    return `/Images/model-detail/${slug}/exterior.${slug === 'urus' ? 'jpg' : 'webp'}`
}

export function SavedConfigurationCard({ configuration }: SavedConfigurationCardProps) {
    const navigate = useNavigate()
    const { maCauHinh, tenCauHinh, tongGia, ngayTao, maChiaSe } = configuration
    const [copied, setCopied] = useState(false)

    // GET /configuration/my returns no maXe, so the car comes from the share-code detail.
    // No fallback id: while it loads (or if it fails) show a neutral label, never another car.
    const { data: sharedDetail } = useSharedConfiguration(maChiaSe)
    const carId = sharedDetail?.maXe ?? 0
    const { data: carData, isPlaceholderData: isCarPlaceholder } = useXeConfigurator(carId)
    // useXeConfigurator has a hard-coded Revuelto placeholder; ignore it.
    const carName = carId > 0 && !isCarPlaceholder ? carData?.tenPhienBan : undefined
    const modelName = carName || 'Lamborghini'
    const imageSrc = getModelExteriorImage(carName)

    const handleCopyCode = () => {
        if (!maChiaSe) return
        void navigator.clipboard.writeText(maChiaSe)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <article className="flex flex-col border border-lambo-pressed bg-lambo-tertiary">
            {/* Image */}
            <div className="h-[200px] border-b border-lambo-pressed bg-lambo-bold-black flex items-center justify-center overflow-hidden">
                {imageSrc ? (
                    <img
                        src={imageSrc}
                        alt={modelName}
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <span className="text-xs uppercase tracking-widest text-lambo-hover font-barlow">
                        {modelName}
                    </span>
                )}
            </div>

            {/* Header */}
            <div className="p-6 border-b border-lambo-pressed">
                <Eyebrow>
                    {modelName} · Cấu hình #{maCauHinh}
                </Eyebrow>
                <SectionHeading as="h3" className="mt-2 break-words">
                    {tenCauHinh}
                </SectionHeading>
            </div>

            {/* Body */}
            <div className="flex flex-1 flex-col gap-4 p-6">
                <div>
                    <p className="text-xs uppercase tracking-widest text-lambo-hover font-barlow">Tổng giá trị</p>
                    <p className="mt-1 font-barlow text-2xl font-semibold text-lambo-primary">
                        {formatCurrency(tongGia, 'VND', 'VIE')}
                    </p>
                </div>

                <div>
                    <p className="text-xs uppercase tracking-widest text-lambo-hover font-barlow">Ngày lưu</p>
                    <p className="mt-1 text-sm text-lambo-secondary">{formatDate(ngayTao)}</p>
                </div>

                <div className="border-t border-lambo-pressed" />

                <div className="space-y-2">
                    <Button
                        size="md"
                        variant="primary"
                        className="w-full justify-center"
                        icon={<SlidersHorizontal className="h-4 w-4" />}
                        iconPosition="left"
                        onClick={() => navigate(`/configurator/${carId}?code=${encodeURIComponent(maChiaSe || '')}`)}
                        disabled={!maChiaSe || carId <= 0}
                    >
                        Tiếp tục config
                    </Button>

                    <Button
                        size="md"
                        variant="light"
                        className="w-full justify-center"
                        icon={copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                        iconPosition="left"
                        onClick={handleCopyCode}
                        disabled={!maChiaSe}
                    >
                        {copied ? 'Đã xuất mã chia sẻ' : 'Xuất cấu hình'}
                    </Button>
                </div>
            </div>
        </article>
    )
}
