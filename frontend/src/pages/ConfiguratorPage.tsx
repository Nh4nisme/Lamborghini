import { useState, useEffect, useMemo, useRef } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { StudioScene } from '../features/configurator/3d/StudioScene'
import { FigmaHeader } from '../features/configurator/components/FigmaHeader'
import type { ConfigStep } from '../features/configurator/components/FigmaHeader'
import { FigmaCanvasOverlays } from '../features/configurator/components/FigmaCanvasOverlays'
import { FigmaCameraBar } from '../features/configurator/components/FigmaCameraBar'
import type { FigmaCameraAngle } from '../features/configurator/components/FigmaCameraBar'
import { FigmaRightPanel } from '../features/configurator/components/FigmaRightPanel'
import { FigmaBottomBar } from '../features/configurator/components/FigmaBottomBar'
import { SummaryModal } from '../features/configurator/components/SummaryModal'
import type {
    CarConfiguration,
    CameraPreset,
    PaintColor,
    RimOption,
    CaliperOption,
    TireOption,
    InteriorTrim,
    CarbonPackage,
    ExhaustOption,
} from '../features/configurator/types'
import {
    PAINT_COLORS,
    RIMS,
    CALIPERS,
    INTERIOR_TRIMS,
} from '../features/configurator/data/lamborghiniData'
import {
    setAudioMuted,
    playUiClick,
    startV12Engine,
    stopV12Engine,
} from '../features/configurator/audio/engineAudio'
import { useXeConfigurator, useTuyChonTheoNhom, useSharedConfiguration } from '../features/configurator/hooks'
import {
    applySharedOptionsToConfig,
    createDefaultConfig,
    getModelForCar,
} from '../features/configurator/utils/configHelpers'
import {
    mapTuyChonToPaintColors,
    mapTuyChonToRims,
    mapTuyChonToInteriorTrims,
    mapTuyChonToCalipers,
    mapTuyChonToTires,
} from '../features/configurator/utils/apiMappers'
import { X, ShieldAlert } from 'lucide-react'
import SaveConfigDrawer from '../features/configurator/components/SaveConfigDrawer'
import { saveConfiguration, sendShareEmail } from '../features/configurator/api'
import { getCarModel } from '../features/configurator/data/modelCatalog'
import { useShowroom } from '../features/showroom/hooks'
import { useToast } from '../contexts/ToastContext'

// ---------------------------------------------------------------------------
// EX08 - Cấu hình tạm theo phiên (sessionStorage)
// Key: lambo_config_v1_<carId> để mỗi dòng xe có một cấu hình riêng.
// ---------------------------------------------------------------------------
const CONFIG_STORAGE_PREFIX = 'lambo_config_v1_'

type StoredConfigKey =
    | 'exteriorColor'
    | 'rim'
    | 'caliper'
    | 'tire'
    | 'interiorTrim'
    | 'carbonLower'
    | 'carbonUpper'
    | 'carbonInterior'
    | 'exhaust'

type StoredConfig = Pick<CarConfiguration, StoredConfigKey>

const getConfigStorageKey = (carId: number) => `${CONFIG_STORAGE_PREFIX}${carId}`

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null

const isPaintColor = (value: unknown): value is PaintColor =>
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.hex === 'string' &&
    typeof value.finish === 'string' &&
    typeof value.category === 'string' &&
    typeof value.description === 'string' &&
    typeof value.roughness === 'number' &&
    typeof value.metalness === 'number' &&
    typeof value.clearcoat === 'number' &&
    typeof value.priceUSD === 'number' &&
    typeof value.priceVND === 'number'

const isRimOption = (value: unknown): value is RimOption =>
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.size === 'string' &&
    typeof value.finish === 'string' &&
    typeof value.hex === 'string' &&
    typeof value.spokeColor === 'string' &&
    typeof value.priceUSD === 'number' &&
    typeof value.priceVND === 'number'

const isCaliperOption = (value: unknown): value is CaliperOption =>
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.hex === 'string' &&
    typeof value.priceUSD === 'number' &&
    typeof value.priceVND === 'number'

const isTireOption = (value: unknown): value is TireOption =>
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.finish === 'string' &&
    typeof value.priceUSD === 'number' &&
    typeof value.priceVND === 'number'

const isInteriorTrim = (value: unknown): value is InteriorTrim =>
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.primaryLeatherHex === 'string' &&
    typeof value.secondaryLeatherHex === 'string' &&
    typeof value.stitchingHex === 'string' &&
    typeof value.priceUSD === 'number' &&
    typeof value.priceVND === 'number'

const isCarbonPackage = (value: unknown): value is CarbonPackage =>
    value === 'body' || value === 'matt_carbon' || value === 'shiny_carbon'

const isExhaustOption = (value: unknown): value is ExhaustOption =>
    value === 'matt_black' || value === 'titanium' || value === 'chrome'

/** Đọc cấu hình tạm đã lưu của phiên; trả về null nếu không có hoặc dữ liệu lỗi. */
const loadStoredConfig = (carId: number): Partial<StoredConfig> | null => {
    try {
        if (typeof window === 'undefined') return null
        const raw = window.sessionStorage.getItem(getConfigStorageKey(carId))
        if (!raw) return null

        const parsed: unknown = JSON.parse(raw)
        if (!isRecord(parsed)) return null

        const stored: Partial<StoredConfig> = {}
        if (isPaintColor(parsed.exteriorColor)) stored.exteriorColor = parsed.exteriorColor
        if (isRimOption(parsed.rim)) stored.rim = parsed.rim
        if (isCaliperOption(parsed.caliper)) stored.caliper = parsed.caliper
        if (isTireOption(parsed.tire)) stored.tire = parsed.tire
        if (isInteriorTrim(parsed.interiorTrim)) stored.interiorTrim = parsed.interiorTrim
        if (isCarbonPackage(parsed.carbonLower)) stored.carbonLower = parsed.carbonLower
        if (isCarbonPackage(parsed.carbonUpper)) stored.carbonUpper = parsed.carbonUpper
        if (typeof parsed.carbonInterior === 'boolean') stored.carbonInterior = parsed.carbonInterior
        if (isExhaustOption(parsed.exhaust)) stored.exhaust = parsed.exhaust

        return Object.keys(stored).length > 0 ? stored : null
    } catch {
        // JSON hỏng hoặc sessionStorage bị chặn -> bỏ qua, dùng cấu hình mặc định.
        return null
    }
}

/** Ghi cấu hình tạm của phiên; bỏ qua lỗi quota / private mode. */
const saveStoredConfig = (carId: number, config: CarConfiguration) => {
    try {
        if (typeof window === 'undefined') return
        const payload: StoredConfig = {
            exteriorColor: config.exteriorColor,
            rim: config.rim,
            caliper: config.caliper,
            tire: config.tire ?? null,
            interiorTrim: config.interiorTrim,
            carbonLower: config.carbonLower,
            carbonUpper: config.carbonUpper,
            carbonInterior: config.carbonInterior,
            exhaust: config.exhaust,
        }
        window.sessionStorage.setItem(getConfigStorageKey(carId), JSON.stringify(payload))
    } catch {
        // Không ghi được thì không ảnh hưởng tới luồng cấu hình.
    }
}

/** Xoá cấu hình tạm của dòng xe khỏi sessionStorage. */
const clearStoredConfig = (carId: number) => {
    try {
        if (typeof window === 'undefined') return
        window.sessionStorage.removeItem(getConfigStorageKey(carId))
    } catch {
        // Bỏ qua lỗi khi xoá.
    }
}

export default function ConfiguratorPage() {
    const { maXe } = useParams<{ maXe?: string }>()
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const toast = useToast()
    const carId = Number(maXe) || 1
    const shareCodeFromUrl = searchParams.get('code')?.trim().toUpperCase() || null

    // Theme state (Dark luxury by default)
    const [theme, setTheme] = useState<'light' | 'dark'>('dark')
    const [currentStep, setCurrentStep] = useState<ConfigStep>('01 EXTERIOR')
    const [activeCameraAngle, setActiveCameraAngle] = useState<FigmaCameraAngle>('SIDE')
    const [isSummaryOpen, setIsSummaryOpen] = useState(false)
    const [isExitModalOpen, setIsExitModalOpen] = useState(false)
    const [isAudioMutedState, setIsAudioMutedState] = useState(false)
    const [isSaveDrawerOpen, setIsSaveDrawerOpen] = useState(false)
    // Showroom chọn ở bước Summary; chưa chọn thì panel hiển thị showroom đầu tiên là đang chọn
    const [selectedShowroom, setSelectedShowroom] = useState<number | null>(null)
    const { data: showrooms = [] } = useShowroom()
    const summaryShowroom = showrooms.find((s) => s.maShowroom === selectedShowroom) ?? showrooms[0] ?? null
    const isLoggedIn = !!localStorage.getItem('accessToken')

    const { data: carData, isPlaceholderData: isCarPlaceholder } = useXeConfigurator(carId)
    // Real version name only: the hook's placeholder is a hard-coded Revuelto.
    const carName = isCarPlaceholder ? null : (carData?.tenPhienBan ?? null)
    // Trang chi tiết dùng maDongXe (/models/:maDongXe), không phải maXe: lấy từ API,
    // chưa có thì về danh sách dòng xe thay vì đoán sai (maXe 4 != Urus).
    const modelPageUrl = !isCarPlaceholder && carData?.maDongXe ? `/models/${carData.maDongXe}` : '/models'
    const { data: rawPaintOptions = [], isSuccess: paintLoaded, isError: paintError } = useTuyChonTheoNhom(carId, 1)
    const { data: rawRimOptions = [] } = useTuyChonTheoNhom(carId, 2)
    const { data: rawInteriorOptions = [] } = useTuyChonTheoNhom(carId, 3)
    const { data: rawCaliperOptions = [] } = useTuyChonTheoNhom(carId, 4)
    // Group 6 (Lốp xe) is only assigned to some cars; an empty answer means "no tyre choice".
    const { data: rawTireOptions = [], isSuccess: tireOptionsLoaded } = useTuyChonTheoNhom(carId, 6)
    const { data: sharedData } = useSharedConfiguration(shareCodeFromUrl)

    // Memoised so the "pick the first API option" effects below only run when the data changes.
    const apiPaintColors = useMemo(() => mapTuyChonToPaintColors(rawPaintOptions), [rawPaintOptions])
    const apiRims = useMemo(() => mapTuyChonToRims(rawRimOptions), [rawRimOptions])
    const apiInteriorTrims = useMemo(() => mapTuyChonToInteriorTrims(rawInteriorOptions), [rawInteriorOptions])
    const apiCalipers = useMemo(() => mapTuyChonToCalipers(rawCaliperOptions), [rawCaliperOptions])
    const apiTires = useMemo(() => mapTuyChonToTires(rawTireOptions), [rawTireOptions])

    // EX08: khôi phục cấu hình tạm của phiên (nếu có) ngay từ lần render đầu.
    const [config, setConfig] = useState<CarConfiguration>(() => {
        const base = createDefaultConfig(carName)
        const stored = loadStoredConfig(carId)
        return stored ? { ...base, ...stored } : base
    })

    // Khi đổi dòng xe: nạp lại cấu hình tạm tương ứng với carId mới.
    const [activeCarId, setActiveCarId] = useState(carId)
    if (activeCarId !== carId) {
        setActiveCarId(carId)
        const base = createDefaultConfig(carName)
        const stored = loadStoredConfig(carId)
        setConfig(stored ? { ...base, ...stored } : base)
    }

    // Bỏ qua lần ghi kế tiếp sau khi người dùng bấm Reset (để xoá entry trong sessionStorage).
    const skipNextPersistRef = useRef(false)

    useEffect(() => {
        const tenPhienBan = carName
        if (!tenPhienBan) return
        const modelData = getModelForCar(tenPhienBan)
        const url = modelData?.url ?? null
        setConfig((prev) =>
            prev.model === tenPhienBan && (prev.customModelUrl ?? null) === url
                ? prev
                : {
                      ...prev,
                      model: tenPhienBan,
                      customModelUrl: url,
                      customModelName: modelData?.name ?? null,
                  }
        )
    }, [carName])

    // Màu đang chọn (mặc định tĩnh, cấu hình tạm của phiên, hoặc màu admin vừa ẩn) phải là màu thật đang hiển thị:
    // có trong danh sách thì lấy bản mới nhất (giá/tên), không có thì chuyển sang màu thật đầu tiên.
    useEffect(() => {
        if (!paintLoaded || apiPaintColors.length === 0) return
        setConfig((prev) => {
            const match = apiPaintColors.find((c) => c.id === prev.exteriorColor.id)
            const next = match ?? apiPaintColors[0]
            return next === prev.exteriorColor ? prev : { ...prev, exteriorColor: next }
        })
    }, [apiPaintColors, paintLoaded])

    useEffect(() => {
        if (apiRims.length > 0 && config.rim === RIMS[0]) {
            setConfig((prev) => ({ ...prev, rim: apiRims[0] }))
        }
    }, [apiRims])

    useEffect(() => {
        if (apiInteriorTrims.length > 0 && config.interiorTrim === INTERIOR_TRIMS[0]) {
            setConfig((prev) => ({ ...prev, interiorTrim: apiInteriorTrims[0] }))
        }
    }, [apiInteriorTrims])

    useEffect(() => {
        if (apiCalipers.length > 0 && config.caliper === CALIPERS[0]) {
            setConfig((prev) => ({ ...prev, caliper: apiCalipers[0] }))
        }
    }, [apiCalipers])

    // Tyres: keep a valid API tyre selected when the car has group 6, and none when it has not
    // (also drops a stale tyre restored from sessionStorage).
    useEffect(() => {
        if (!tireOptionsLoaded) return
        setConfig((prev) => {
            const current = prev.tire ? apiTires.find((tire) => tire.id === prev.tire?.id) : undefined
            const next = current ?? apiTires[0] ?? null
            return next === prev.tire ? prev : { ...prev, tire: next }
        })
    }, [apiTires, tireOptionsLoaded])

    // Import shared configuration options when ?code=... is present in URL
    useEffect(() => {
        if (!sharedData) return
        if (sharedData.maXe && sharedData.maXe !== carId) {
            window.location.replace(`/configurator/${sharedData.maXe}/edit?code=${encodeURIComponent(sharedData.maChiaSe)}`)
            return
        }
        setConfig((prev) =>
            applySharedOptionsToConfig(prev, sharedData.danhSachMaTuyChon, {
                paints: apiPaintColors,
                rims: apiRims,
                interiors: apiInteriorTrims,
                calipers: apiCalipers,
                tires: apiTires,
            })
        )
    }, [sharedData, carId, apiPaintColors, apiRims, apiInteriorTrims, apiCalipers, apiTires])

    // EX08: lưu cấu hình tạm của phiên theo carId để reload vẫn giữ lựa chọn.
    useEffect(() => {
        if (skipNextPersistRef.current) {
            skipNextPersistRef.current = false
            return
        }
        saveStoredConfig(carId, config)
    }, [config, carId])

    // Map active angle to Camera Preset for 3D Viewport
    const getCameraPreset = (): CameraPreset => {
        if (currentStep === '02 INTERIOR') {
            return 'cockpit'
        }
        switch (activeCameraAngle) {
            case 'FRONT':
                return 'front_fascia'
            case 'SIDE':
                return 'side_profile'
            case 'REAR':
                return 'rear_three_quarter'
            case 'DETAIL':
                return 'wheel_closeup'
            default:
                return 'side_profile'
        }
    }

    const handleUpdateConfig = (partial: Partial<CarConfiguration>) => {
        setConfig((prev) => ({ ...prev, ...partial }))
    }

    const handleSelectColor = (color: PaintColor) => {
        playUiClick()
        setConfig((prev) => ({ ...prev, exteriorColor: color }))
    }

    const handleToggleAudio = () => {
        const nextMuted = !isAudioMutedState
        setIsAudioMutedState(nextMuted)
        setAudioMuted(nextMuted)
        if (nextMuted) {
            stopV12Engine()
        }
    }

    const handleToggleTheme = () => {
        setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
    }

    const handleNextStep = () => {
        playUiClick()
        if (currentStep === '01 EXTERIOR') {
            setCurrentStep('02 INTERIOR')
        } else if (currentStep === '02 INTERIOR') {
            setCurrentStep('03 OPTIONS')
        } else if (currentStep === '03 OPTIONS') {
            setCurrentStep('04 SUMMARY')
        } else if (currentStep === '04 SUMMARY') {
            // UC004: xác nhận cấu hình thì báo "Xác nhận thành công" rồi mở bảng tóm tắt
            toast.success('Xác nhận thành công')
            setIsSummaryOpen(true)
        }
    }

    const handleResetConfig = () => {
        playUiClick()
        // EX08: xoá cấu hình tạm của phiên cho dòng xe này.
        clearStoredConfig(carId)
        skipNextPersistRef.current = true
        // Reset to the first API option, falling back to the static catalogue.
        setConfig((prev) => ({
            ...prev,
            exteriorColor: apiPaintColors[0] ?? PAINT_COLORS[0], // PAINT_COLORS chỉ để 3D có màu khi xe chưa có màu thật
            rim: apiRims[0] ?? RIMS[0],
            caliper: apiCalipers[0] ?? CALIPERS[0],
            tire: apiTires[0] ?? null,
            carbonLower: 'body',
            carbonUpper: 'body',
            carbonInterior: false,
            exhaust: 'matt_black',
            doorsOpen: false,
            interiorTrim: apiInteriorTrims[0] ?? INTERIOR_TRIMS[0],
        }))
        setActiveCameraAngle('SIDE')
        setCurrentStep('01 EXTERIOR')
    }

    /** `maTuyChon` of every DB-backed selection; static fallback ids (non-numeric) are skipped. */
    const getSelectedOptionIds = (): number[] =>
        [config.exteriorColor.id, config.rim.id, config.caliper?.id, config.interiorTrim?.id, config.tire?.id]
            .filter(Boolean)
            .map((id) => parseInt(id as string))
            .filter((n) => !isNaN(n))

    const handleSaveAccount = async (tenCauHinh: string) => {
        const danhSachMaTuyChon = getSelectedOptionIds()
        return saveConfiguration({ maXe: carId, tenCauHinh, tongGia: totalPriceVND, danhSachMaTuyChon })
    }

    const handleGuestSaveAndSendEmail = async (payload: { email: string; ho: string; ten: string }) => {
        const danhSachMaTuyChon = getSelectedOptionIds()
        const saveRes = await saveConfiguration({ maXe: carId, tenCauHinh: defaultConfigName, tongGia: totalPriceVND, danhSachMaTuyChon })
        await sendShareEmail({ email: payload.email, ho: payload.ho, ten: payload.ten, maChiaSe: saveRes.maChiaSe })
        return { message: saveRes.message, maChiaSe: saveRes.maChiaSe }
    }

    // UC014: chưa đăng nhập thì sang trang đăng nhập, xong quay lại đúng trang này.
    // Cấu hình đang chọn vẫn còn vì đã lưu tạm trong sessionStorage (EX08).
    const handleRequestLogin = () => {
        navigate(`/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`)
    }

    const isLight = theme === 'light'
    const carSlug = getCarModel(carName ?? undefined).slug

    // Keyboard shortcuts for studio controls
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return

            if (e.key === 't' || e.key === 'T') {
                handleToggleTheme()
            } else if (e.key === 'd' || e.key === 'D') {
                setConfig((prev) => ({ ...prev, doorsOpen: !prev.doorsOpen }))
            } else if (e.key === 'l' || e.key === 'L') {
                setConfig((prev) => ({ ...prev, lightsOn: !prev.lightsOn }))
            } else if (e.key === 'e' || e.key === 'E') {
                setConfig((prev) => {
                    const next = !prev.engineStarted
                    if (next) {
                        startV12Engine(undefined, carSlug)
                    } else {
                        stopV12Engine()
                    }
                    return { ...prev, engineStarted: next }
                })
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [carSlug])

    const modelTitle = (carData?.tenPhienBan ?? carSlug).toUpperCase()

    // compute derived price/name values after config is initialized
    const defaultConfigName = `${modelTitle} - ${config.exteriorColor.name}`
    const totalPriceVND = (carData?.giaKhoiDiem ?? 0) + (config.exteriorColor.priceVND ?? 0) + (config.rim.priceVND ?? 0) + (config.caliper?.priceVND ?? 0) + (config.tire?.priceVND ?? 0)

    return (
        <div
            className={`relative w-screen h-screen overflow-hidden flex flex-col justify-between transition-colors duration-200 select-none print:w-full print:h-auto print:overflow-visible print:bg-white print:text-black ${
                isLight ? 'bg-[#f4f4f6] text-[#111111]' : 'bg-[#101110] text-[#f5f5f1]'
            }`}
        >
            {/* 1. Top Header Bar */}
            <div className="print:hidden">
                <FigmaHeader
                    modelTitle={modelTitle}
                    currentStep={currentStep}
                    onSelectStep={(step) => {
                        playUiClick()
                        setCurrentStep(step)
                    }}
                    theme={theme}
                    onToggleTheme={handleToggleTheme}
                    isAudioMuted={isAudioMutedState}
                    onToggleAudio={handleToggleAudio}
                    onExit={() => setIsExitModalOpen(true)}
                />
            </div>

            {/* 2. Main Middle Section: Left 3D Canvas + Right Configuration Panel */}
            <div className="relative flex-1 flex flex-col lg:flex-row overflow-hidden w-full print:hidden">
                {/* 2A. Left 3D Viewport Area */}
                <div className="relative flex-1 h-full min-h-[350px] overflow-hidden">
                    {/* Three.js 3D Studio Scene */}
                    <StudioScene
                        config={config}
                        activeCameraPreset={getCameraPreset()}
                        theme={theme}
                        onControlsInteracted={() => {}}
                        onModelLoaded={(name, url) => {
                            setConfig((prev) => ({
                                ...prev,
                                customModelUrl: url,
                                customModelName: name,
                                model: name,
                            }))
                        }}
                    />

                    {/* Canvas HUD Overlays (Top-left branding & Top-right color info) */}
                    <FigmaCanvasOverlays
                        theme={theme}
                        exteriorColor={config.exteriorColor}
                        modelTitle={modelTitle}
                        viewModeLabel={
                            currentStep === '02 INTERIOR'
                                ? 'GÓC NHÌN KHOANG LÁI'
                                : currentStep === '03 OPTIONS'
                                ? 'KHÍ ĐỘNG HỌC & TÙY CHỌN'
                                : currentStep === '04 SUMMARY'
                                ? 'TỔNG QUAN CẤU HÌNH'
                                : 'GÓC NHÌN NGOẠI THẤT'
                        }
                    />

                    {/* Bottom Camera Angle Pills (< FRONT SIDE REAR DETAIL >) */}
                    <FigmaCameraBar
                        activeAngle={activeCameraAngle}
                        onSelectAngle={(angle) => {
                            playUiClick()
                            setActiveCameraAngle(angle)
                        }}
                        theme={theme}
                    />

                    {/* Model Switcher Pill (Top left under title) */}
                </div>

                <FigmaRightPanel
                    currentStep={currentStep}
                    config={config}
                    onUpdateConfig={handleUpdateConfig}
                    onSelectColor={handleSelectColor}
                    theme={theme}
                    paintColors={apiPaintColors}
                    paintStatus={paintError ? 'error' : paintLoaded ? 'ready' : 'loading'}
                    rims={apiRims.length > 0 ? apiRims : undefined}
                    interiorTrims={apiInteriorTrims.length > 0 ? apiInteriorTrims : undefined}
                    calipers={apiCalipers.length > 0 ? apiCalipers : undefined}
                    tires={apiTires}
                    selectedShowroom={selectedShowroom}
                    onSelectShowroom={setSelectedShowroom}
                />
            </div>

            {/* 3. Bottom Sticky Action Bar */}
            <div className="print:hidden">
                <FigmaBottomBar
                    modelTitle={modelTitle}
                    config={config}
                    currentStep={currentStep}
                    onNextStep={handleNextStep}
                    onSave={() => setIsSaveDrawerOpen(true)}
                    onReset={handleResetConfig}
                    theme={theme}
                />
            </div>

            {/* 4. Specification Sheet Modal */}
            <SummaryModal
                config={config}
                isOpen={isSummaryOpen}
                onClose={() => setIsSummaryOpen(false)}
                maXe={carId}
                shareCode={shareCodeFromUrl}
                showroom={summaryShowroom}
            />

            {/* 5. Exit Confirmation Modal */}
            {isExitModalOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 select-none"
                    onClick={() => setIsExitModalOpen(false)}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className={`w-full max-w-md p-6 border relative ${
                            isLight
                                ? 'bg-white border-[#d9ddd4] text-[#171817]'
                                : 'bg-[#101110] border-[#343831] text-[#f5f5f1]'
                        }`}
                    >
                        <button
                            onClick={() => setIsExitModalOpen(false)}
                            className="absolute top-4 right-4 text-neutral-400 hover:text-white cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        <div className="flex items-center gap-3 mb-3">
                            <ShieldAlert className="w-6 h-6 text-lambo-primary" />
                            <h3
                                className="text-xl font-bold uppercase tracking-wider font-barlow"
                            >
                                THOÁT KHỎI BỘ CẤU HÌNH
                            </h3>
                        </div>

                        <p className="text-xs text-neutral-400 leading-relaxed mb-6">
                            Bạn có muốn lưu lại cấu hình độc bản của mình hoặc quay trở lại trang chi tiết dòng xe?
                        </p>

                        <div className="flex items-center gap-3 justify-end">
                            <button
                                onClick={() => {
                                    setIsExitModalOpen(false)
                                    navigate(modelPageUrl)
                                }}
                                className="px-4 py-2 text-xs font-bold uppercase tracking-wider border border-neutral-600 hover:border-neutral-400 cursor-pointer font-barlow"
                            >
                                VỀ TRANG XE
                            </button>
                            <button
                                onClick={() => {
                                    setIsExitModalOpen(false)
                                    setIsSummaryOpen(true)
                                }}
                                className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-lambo-primary text-lambo-bold-black hover:bg-lambo-hover active:bg-lambo-pressed cursor-pointer font-barlow"
                            >
                                XUẤT BẢNG BÁO GIÁ
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <SaveConfigDrawer
                isOpen={isSaveDrawerOpen}
                onClose={() => setIsSaveDrawerOpen(false)}
                theme={theme}
                isLoggedIn={isLoggedIn}
                modelTitle={modelTitle}
                defaultConfigName={defaultConfigName}
                totalPriceVND={totalPriceVND}
                onSaveAccount={handleSaveAccount}
                onGuestSaveAndSendEmail={handleGuestSaveAndSendEmail}
                onRequestLogin={handleRequestLogin}
            />
        </div>
    )
}
