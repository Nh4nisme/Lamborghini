import { useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { ScrollToTop } from '../../../../components/feedback/ScrollToTop'
import { Button } from '../../../../components/ui/Button'
import { ConfigurationPreview } from '../../../../features/profile/user/configuration-export/components/ConfigurationPreview'
import { ExportHeader } from '../../../../features/profile/user/configuration-export/components/ExportHeader'
import { ExportSettingsPanel } from '../../../../features/profile/user/configuration-export/components/ExportSettingsPanel'
import { EXPORT_FORMAT_OPTIONS } from '../../../../features/profile/user/configuration-export/data'
import type { ExportConfiguration } from '../../../../features/profile/user/configuration-export/types'
import { useSavedConfigurations } from '../../../../features/profile/user/saved-configurations/hooks'
import { useSharedConfiguration, useXeConfigurator } from '../../../../features/configurator/hooks'
import { formatCurrency } from '../../../../features/configurator/utils/pricing'

export default function ConfigurationExportPage() {
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const [format, setFormat] = useState(EXPORT_FORMAT_OPTIONS[0].value)
    const [includeOptions, setIncludeOptions] = useState(true)
    const [copied, setCopied] = useState(false)

    const codeFromUrl = searchParams.get('code')?.trim().toUpperCase() || null
    const { data: savedList, isLoading: isSavedLoading, isError: isSavedError } = useSavedConfigurations()

    const latestSaved = savedList && savedList.length > 0 ? savedList[0] : null
    const activeShareCode = codeFromUrl ?? latestSaved?.maChiaSe ?? null

    const { data: sharedDetail, isLoading: isSharedLoading } = useSharedConfiguration(activeShareCode)
    const carId = sharedDetail?.maXe ?? 1
    const { data: carData } = useXeConfigurator(carId)

    const isLoading = isSavedLoading || (!!activeShareCode && isSharedLoading)

    const activeConfig: ExportConfiguration | null = sharedDetail
        ? {
              tenDongXe: carData?.tenPhienBan ?? sharedDetail.tenCauHinh,
              maCauHinh: sharedDetail.maChiaSe,
              ngayLuu: latestSaved?.ngayTao
                  ? latestSaved.ngayTao.slice(0, 10).split('-').reverse().join('.')
                  : new Date().toLocaleDateString('vi-VN'),
              cauHinhTomTat: [
                  `Tên cấu hình: ${sharedDetail.tenCauHinh}`,
                  `Tổng giá: ${formatCurrency(sharedDetail.tongGia, 'VND', 'VIE')}`,
                  `Mã xe: #${sharedDetail.maXe} · ${sharedDetail.danhSachMaTuyChon.length} tùy chọn đã chọn`,
              ],
              hinhAnh: carData?.hinhAnh || '/Images/homepage/Revuelto.png',
              linkChiaSe: `${window.location.origin}/configurator/${sharedDetail.maXe}?code=${encodeURIComponent(sharedDetail.maChiaSe)}`,
          }
        : null

    const handleCopyLink = () => {
        if (!activeConfig) return
        void navigator.clipboard.writeText(activeConfig.linkChiaSe)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const handleDownload = () => {
        if (!activeConfig) return
        const payload = includeOptions
            ? {
                  ...activeConfig,
                  maXe: sharedDetail?.maXe,
                  danhSachMaTuyChon: sharedDetail?.danhSachMaTuyChon ?? [],
              }
            : {
                  tenDongXe: activeConfig.tenDongXe,
                  maChiaSe: activeConfig.maCauHinh,
                  linkChiaSe: activeConfig.linkChiaSe,
              }

        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `lamborghini-${activeConfig.maCauHinh}.${format === 'json' ? 'json' : 'txt'}`
        a.click()
        URL.revokeObjectURL(url)
    }

    return (
        <div data-node-id="2009:5894" className="min-h-screen bg-lambo-bold-black pb-20 text-[#e5e5e5]">
            <div className="mx-auto max-w-5xl px-4 sm:px-6">
                <ExportHeader />

                {isLoading && (
                    <div className="flex items-center justify-center py-20">
                        <div className="h-10 w-10 animate-spin rounded-full border-2 border-lambo-primary border-t-transparent" />
                    </div>
                )}

                {!isLoading && !activeConfig && (
                    <div className="border border-lambo-pressed bg-lambo-tertiary p-8 text-sm text-lambo-hover">
                        <p>
                            {isSavedError
                                ? 'Không thể tải cấu hình đã lưu (vui lòng đăng nhập hoặc kiểm tra lại phiên).'
                                : 'Bạn chưa có cấu hình nào được lưu để xuất và chia sẻ.'}
                        </p>
                        <Button variant="primary" className="mt-5" onClick={() => navigate('/configurator/1')}>
                            Mở bộ cấu hình xe
                        </Button>
                    </div>
                )}

                {!isLoading && activeConfig && (
                    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_416px]">
                        <ConfigurationPreview configuration={activeConfig} />

                        <ExportSettingsPanel
                            format={format}
                            onFormatChange={setFormat}
                            includeOptions={includeOptions}
                            onIncludeOptionsChange={setIncludeOptions}
                            shareLink={activeConfig.linkChiaSe}
                            onCopyLink={handleCopyLink}
                            copied={copied}
                            onDownload={handleDownload}
                        />
                    </div>
                )}
            </div>

            <ScrollToTop />
        </div>
    )
}
