import React, { useState } from 'react';
import type {
  CarConfiguration,
  PaintColor,
  RimOption,
  InteriorTrim,
  CaliperOption,
  TireOption,
} from '../types';
import {
  RIMS,
  CALIPERS,
  CARBON_LOWER_OPTIONS,
  INTERIOR_TRIMS,
} from '../data/lamborghiniData';
import type { ConfigStep } from './FigmaHeader';
import { Check, ChevronDown, Power, Eye, MapPin } from 'lucide-react';
import { startV12Engine, stopV12Engine, revV12Engine } from '../audio/engineAudio';
import { formatCurrency, calculatePriceBreakdown } from '../utils/pricing';
import { useShowroom } from '../../showroom/hooks';

interface FigmaRightPanelProps {
  currentStep: ConfigStep;
  config: CarConfiguration;
  onUpdateConfig: (partial: Partial<CarConfiguration>) => void;
  onSelectColor: (color: PaintColor) => void;
  theme: 'light' | 'dark';
  /** Màu sơn thật của xe (đã lọc màu ẩn); không có dữ liệu giả thay thế */
  paintColors?: PaintColor[];
  paintStatus?: 'loading' | 'error' | 'ready';
  rims?: RimOption[];
  interiorTrims?: InteriorTrim[];
  calipers?: CaliperOption[];
  /** Tyre options (group 6). The section is hidden when the car has none. */
  tires?: TireOption[];
  /** Showroom khách chọn ở bước Summary (state nằm ở trang để nút liên hệ dùng lại) */
  selectedShowroom: number | null;
  onSelectShowroom: (maShowroom: number) => void;
}

/** Keeps the first option per id so list keys stay unique whatever the data source returns. */
function uniqueById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

export const FigmaRightPanel: React.FC<FigmaRightPanelProps> = ({
  currentStep,
  config,
  onUpdateConfig,
  onSelectColor,
  theme,
  paintColors,
  paintStatus = 'ready',
  rims,
  interiorTrims,
  calipers,
  tires,
  selectedShowroom,
  onSelectShowroom,
}) => {
  const isLight = theme === 'light';
  const [paintFilter, setPaintFilter] = useState<string>('METALLIC');
  const [isWheelsOpen, setIsWheelsOpen] = useState(false);
  const [isTrimOpen, setIsTrimOpen] = useState(false);

  const availablePaintColors = uniqueById(paintColors ?? [])
  const availableRims = uniqueById(rims ?? RIMS)
  const availableInteriorTrims = uniqueById(interiorTrims ?? INTERIOR_TRIMS)
  const availableCalipers = uniqueById(calipers ?? CALIPERS)
  const availableTires = uniqueById(tires ?? [])
  
  // Tab nhóm màu lấy từ dữ liệu thật; nhóm đang chọn không còn màu (vd admin vừa ẩn) thì chuyển sang nhóm đầu
  const filterTabs: string[] = Array.from(
    new Set(availablePaintColors.map((c) => (c.paintGroup ?? 'METALLIC').toUpperCase()))
  )
  const activePaintFilter = filterTabs.includes(paintFilter.toUpperCase()) ? paintFilter.toUpperCase() : (filterTabs[0] ?? '')

  const filteredPaintColors = availablePaintColors.filter((color) => {
    return (color.paintGroup ?? 'METALLIC').toUpperCase() === activePaintFilter
  })

  // Count per group
  const groupCounts = filterTabs.reduce<Record<string, number>>((acc, group) => {
    acc[group] = availablePaintColors.filter((c) => (c.paintGroup ?? 'METALLIC').toUpperCase() === group).length
    return acc
  }, {})

  // Showroom thật từ GET /api/showroom (chỉ showroom đang hoạt động); mặc định chọn showroom đầu tiên
  const { data: showrooms = [], isLoading: showroomsLoading, isError: showroomsError } = useShowroom();
  const activeShowroom = selectedShowroom ?? showrooms[0]?.maShowroom ?? null;

  const breakdown = calculatePriceBreakdown(config);

  return (
    <aside
      className={`w-full lg:w-[400px] shrink-0 border-l flex flex-col justify-between overflow-y-auto z-20 select-none transition-colors duration-200 ${
        isLight
          ? 'bg-[#ffffff] border-[#e5e7eb] text-[#171817]'
          : 'bg-[#191b19] border-[#343831] text-[#f5f5f1]'
      }`}
    >
      <div className="p-6 lg:p-8 space-y-6">
        {/* =========================================================================
            STEP 01: EXTERIOR
            ========================================================================= */}
        {currentStep === '01 EXTERIOR' && (
          <div className="space-y-6">
            {/* Step Introduction */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs leading-4">
                <span className={`font-semibold uppercase tracking-[0.96px] ${isLight ? 'text-neutral-500' : 'text-[#9ea39b]'}`}>
                  01 / NGOẠI THẤT
                </span>
                <span className={isLight ? 'text-neutral-400' : 'text-[#9ea39b]'}>
                  1 / 4
                </span>
              </div>
              <h2
                className="text-4xl lg:text-[48px] font-bold uppercase leading-[1.08] font-barlow"
              >
                DẤU ẤN CỦA RIÊNG BẠN.
              </h2>
            </div>

            {/* Section: Exterior Paint */}
            <div className="space-y-4">
              <div className="flex items-baseline justify-between">
                <span
                  className="text-2xl lg:text-[28px] font-semibold uppercase leading-8 font-barlow"
                >
                  MÀU SƠN NGOẠI THẤT
                </span>
                <span className={`text-xs ${isLight ? 'text-neutral-500' : 'text-[#9ea39b]'}`}>
                  {String(filteredPaintColors.length).padStart(2, '0')} MÀU
                </span>
              </div>

              <div
                className={`flex items-center gap-6 border-b text-xs font-semibold uppercase tracking-[0.96px] pb-3 ${
                  isLight ? 'border-neutral-200' : 'border-[#343831]'
                }`}
              >
                {filterTabs.map((tab) => {
                  const isActive = activePaintFilter === tab
                  const count = groupCounts[tab] ?? 0
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setPaintFilter(tab)}
                      className={`transition-colors cursor-pointer ${
                        isActive
                          ? isLight
                            ? 'text-[#171817]'
                            : 'text-[#f5f5f1]'
                          : isLight
                          ? 'text-neutral-400 hover:text-[#171817]'
                          : 'text-[#9ea39b] hover:text-[#f5f5f1]'
                      }`}
                    >
                      {tab}{count > 0 ? ` (${count})` : ''}
                    </button>
                  )
                })}
              </div>

              {paintStatus === 'loading' && availablePaintColors.length === 0 && (
                <p className={`text-sm ${isLight ? 'text-neutral-500' : 'text-[#9ea39b]'}`}>Đang tải màu sơn...</p>
              )}
              {paintStatus === 'error' && (
                <p role="alert" className="text-sm text-red-400">Không tải được danh sách màu sơn. Vui lòng tải lại trang.</p>
              )}
              {paintStatus === 'ready' && availablePaintColors.length === 0 && (
                <p className={`text-sm ${isLight ? 'text-neutral-500' : 'text-[#9ea39b]'}`}>Xe này hiện chưa có màu sơn nào đang mở bán.</p>
              )}

              {/* hiện đủ mọi màu đang hiển thị (không cắt 8 màu) để màu admin vừa mở lại luôn xuất hiện */}
              <div className="grid grid-cols-4 gap-x-4 gap-y-3">
                {filteredPaintColors.map((color) => {
                  const isSelected = config.exteriorColor.id === color.id
                  return (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => onSelectColor(color)}
                      aria-label={color.name}
                      title={`${color.name} - ${color.finish}`}
                      className={`relative h-[56px] w-full p-1 transition-colors cursor-pointer flex items-center justify-center ${
                        isSelected
                          ? 'border-2 border-[#eac500]'
                          : isLight
                          ? 'border border-neutral-300 hover:border-neutral-500'
                          : 'border border-[#343831] hover:border-[#6b7068]'
                      }`}
                    >
                      <span
                        className="block w-full h-full"
                        style={{ backgroundColor: color.hex }}
                      />
                      {isSelected && (
                        <span className="absolute inset-0 m-auto w-6 h-6 rounded-full bg-[#171817] flex items-center justify-center">
                          <Check className="w-3.5 h-3.5 text-[#f5f5f1] stroke-[2.5]" />
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>

              {/* Selected Color Name & Details */}
              <div className="space-y-1">
                <div
                  className="text-2xl lg:text-[26px] font-semibold uppercase leading-8 font-barlow"
                >
                  {config.exteriorColor.name}
                </div>
                <div className={`text-sm leading-5 ${isLight ? 'text-neutral-500' : 'text-[#9ea39b]'}`}>
                  {config.exteriorColor.finish === 'matt'
                    ? 'Sơn mờ / hoàn thiện satin'
                    : 'Sơn ánh kim / hoàn thiện bóng'}
                </div>
              </div>
            </div>

            <div className={`h-px w-full ${isLight ? 'bg-neutral-200' : 'bg-[#343831]'}`} />

            {/* Section: Wheels Dropdown */}
            <div className="space-y-2">
              <label
                className={`block text-xs font-semibold uppercase tracking-[0.96px] leading-4 ${
                  isLight ? 'text-neutral-500' : 'text-[#9ea39b]'
                }`}
              >
                MÂM XE
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsWheelsOpen(!isWheelsOpen);
                    setIsTrimOpen(false);
                  }}
                  className={`w-full h-12 px-4 flex items-center justify-between text-base font-normal border cursor-pointer transition-colors ${
                    isLight
                      ? 'bg-neutral-50 border-neutral-300 text-[#171817] hover:border-neutral-400'
                      : 'bg-[#191b19] border-[#343831] text-[#f5f5f1] hover:border-[#6b7068]'
                  }`}
                >
                  <span className="truncate pr-2">{config.rim.name}</span>
                  <ChevronDown className={`w-5 h-5 shrink-0 text-[#9ea39b] transition-transform ${isWheelsOpen ? 'rotate-180' : ''}`} />
                </button>

                {isWheelsOpen && (
                  <div
                    className={`absolute top-full left-0 right-0 mt-1 border shadow-xl z-30 overflow-hidden ${
                      isLight ? 'bg-white border-neutral-300' : 'bg-[#191b19] border-[#343831]'
                    }`}
                  >
                    {availableRims.map((rim) => (
                      <button
                        key={rim.id}
                        type="button"
                        onClick={() => {
                          onUpdateConfig({ rim });
                          setIsWheelsOpen(false);
                        }}
                        className={`w-full px-4 py-2.5 text-sm text-left font-medium transition-colors cursor-pointer flex items-center justify-between ${
                          config.rim.id === rim.id
                            ? 'bg-[#eac500] text-[#171817] font-semibold'
                            : isLight
                            ? 'hover:bg-neutral-100 text-neutral-800'
                            : 'hover:bg-white/5 text-[#f5f5f1]'
                        }`}
                      >
                        <span className="flex flex-col">
                          <span>{rim.name}</span>
                          <span className={`text-[11px] font-normal ${config.rim.id === rim.id ? 'opacity-75' : 'text-[#9ea39b]'}`}>
                            {rim.finish}
                          </span>
                        </span>
                        {config.rim.id === rim.id && <Check className="w-4 h-4" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Section: Exterior Trim Dropdown */}
            <div className="space-y-2">
              <label
                className={`block text-xs font-semibold uppercase tracking-[0.96px] leading-4 ${
                  isLight ? 'text-neutral-500' : 'text-[#9ea39b]'
                }`}
              >
                ỐP NGOẠI THẤT
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsTrimOpen(!isTrimOpen);
                    setIsWheelsOpen(false);
                  }}
                  className={`w-full h-12 px-4 flex items-center justify-between text-base font-normal border cursor-pointer transition-colors ${
                    isLight
                      ? 'bg-neutral-50 border-neutral-300 text-[#171817] hover:border-neutral-400'
                      : 'bg-[#191b19] border-[#343831] text-[#f5f5f1] hover:border-[#6b7068]'
                  }`}
                >
                  <span className="truncate pr-2">{CARBON_LOWER_OPTIONS.find((c) => c.id === config.carbonLower)?.name || 'Nero / đen bóng'}</span>
                  <ChevronDown className={`w-5 h-5 shrink-0 text-[#9ea39b] transition-transform ${isTrimOpen ? 'rotate-180' : ''}`} />
                </button>

                {isTrimOpen && (
                  <div
                    className={`absolute top-full left-0 right-0 mt-1 border shadow-xl z-30 overflow-hidden ${
                      isLight ? 'bg-white border-neutral-300' : 'bg-[#191b19] border-[#343831]'
                    }`}
                  >
                    {CARBON_LOWER_OPTIONS.map((trim) => (
                      <button
                        key={trim.id}
                        type="button"
                        onClick={() => {
                          onUpdateConfig({ carbonLower: trim.id });
                          setIsTrimOpen(false);
                        }}
                        className={`w-full px-4 py-2.5 text-sm text-left font-medium transition-colors cursor-pointer flex items-center justify-between ${
                          config.carbonLower === trim.id
                            ? 'bg-[#eac500] text-[#171817] font-semibold'
                            : isLight
                            ? 'hover:bg-neutral-100 text-neutral-800'
                            : 'hover:bg-white/5 text-[#f5f5f1]'
                        }`}
                      >
                        <span>{trim.name}</span>
                        {config.carbonLower === trim.id && <Check className="w-4 h-4" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Section: Brake Calipers */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className={`text-xs font-semibold uppercase tracking-[0.96px] leading-4 ${isLight ? 'text-neutral-500' : 'text-[#9ea39b]'}`}>
                  KẸP PHANH
                </span>
                <span className={`text-xs ${isLight ? 'text-neutral-400' : 'text-[#9ea39b]'}`}>
                  {String(availableCalipers.length).padStart(2, '0')} TÙY CHỌN
                </span>
              </div>
              <div className="grid grid-cols-8 gap-1.5">
                {availableCalipers.map((caliper) => {
                  const isSelected = config.caliper.id === caliper.id
                  return (
                    <button
                      key={caliper.id}
                      type="button"
                      onClick={() => onUpdateConfig({ caliper })}
                      aria-label={caliper.name}
                      aria-pressed={isSelected}
                      title={caliper.name}
                      className={`relative aspect-square w-full p-0.5 transition-colors cursor-pointer flex items-center justify-center ${
                        isSelected
                          ? 'border-2 border-[#eac500]'
                          : isLight
                          ? 'border border-neutral-300 hover:border-neutral-500'
                          : 'border border-[#343831] hover:border-[#6b7068]'
                      }`}
                    >
                      <span
                        className="block w-full h-full"
                        style={{ backgroundColor: caliper.hex }}
                      />
                      {isSelected && (
                        <span className="absolute inset-0 m-auto w-4 h-4 rounded-full bg-[#171817] flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 text-[#f5f5f1] stroke-[2.5]" />
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
              <div className="flex items-baseline justify-between gap-3 text-xs pt-0.5">
                <span className="font-medium">{config.caliper.name}</span>
                <span className={`shrink-0 ${isLight ? 'text-neutral-500' : 'text-[#9ea39b]'}`}>
                  {formatCurrency(
                    config.currency === 'VND' ? config.caliper.priceVND : config.caliper.priceUSD,
                    config.currency,
                    config.language
                  )}
                </span>
              </div>
            </div>

            {/* Section: Tyres (group 6) — only for cars that offer a tyre choice */}
            {availableTires.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-semibold uppercase tracking-[0.96px] leading-4 ${isLight ? 'text-neutral-500' : 'text-[#9ea39b]'}`}>
                    LỐP XE
                  </span>
                  <span className={`text-xs ${isLight ? 'text-neutral-400' : 'text-[#9ea39b]'}`}>
                    {String(availableTires.length).padStart(2, '0')} TÙY CHỌN
                  </span>
                </div>
                <div className="space-y-1" role="radiogroup" aria-label="Lốp xe">
                  {availableTires.map((tire) => {
                    const isSelected = config.tire?.id === tire.id
                    return (
                      <button
                        key={tire.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        data-tire-id={tire.id}
                        onClick={() => onUpdateConfig({ tire })}
                        className={`w-full h-10 px-3 flex items-center justify-between gap-3 text-xs text-left border transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#eac500] font-semibold'
                            : isLight
                            ? 'border-neutral-300 hover:border-neutral-500'
                            : 'border-[#343831] hover:border-[#6b7068]'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          {isSelected ? (
                            <Check className="w-3.5 h-3.5 shrink-0 text-[#eac500]" />
                          ) : (
                            <span className="w-3.5 h-3.5 shrink-0" />
                          )}
                          <span className="truncate">{tire.name}</span>
                        </span>
                        <span className={`shrink-0 ${isLight ? 'text-neutral-500' : 'text-[#9ea39b]'}`}>
                          {formatCurrency(
                            config.currency === 'VND' ? tire.priceVND : tire.priceUSD,
                            config.currency,
                            config.language
                          )}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Guide / Personalization Note (Unslop: quiet bar marker, no tinted box) */}
            <div className="flex items-start gap-3 pt-2">
              <div className="w-[3px] h-9 bg-[#eac500] shrink-0" />
              <p className={`text-sm leading-5 ${isLight ? 'text-neutral-600' : 'text-[#9ea39b]'}`}>
                Tiếp tục sang nội thất để chọn chất liệu, màu sắc và đường chỉ khâu.
              </p>
            </div>
          </div>
        )}

        {/* =========================================================================
            STEP 02: INTERIOR
            ========================================================================= */}
        {currentStep === '02 INTERIOR' && (
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between text-xs font-mono uppercase tracking-[0.18em] mb-1">
                <span className={isLight ? 'text-neutral-500 font-semibold' : 'text-neutral-400 font-semibold'}>
                  02 / NỘI THẤT
                </span>
                <span className={isLight ? 'text-neutral-400' : 'text-neutral-500'}>
                  2 / 4
                </span>
              </div>
              <h2
                className="text-3xl font-black uppercase tracking-[0.08em] leading-tight font-barlow"
              >
                CHẾ TÁC CHO NGƯỜI CẦM LÁI.
              </h2>
            </div>

            <div className="space-y-3">
              <span
                className="text-sm font-extrabold uppercase tracking-[0.16em] block font-barlow"
              >
                BỌC NỘI THẤT & GHẾ
              </span>
              <div className="space-y-2">
                {availableInteriorTrims.map((trim) => {
                  const isSelected = config.interiorTrim.id === trim.id
                  return (
                    <button
                      key={trim.id}
                      onClick={() => onUpdateConfig({ interiorTrim: trim })}
                      className={`w-full p-3 text-left border transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'border-lambo-primary bg-lambo-primary/10'
                          : isLight
                          ? 'border-neutral-200 hover:border-neutral-400 bg-neutral-50'
                          : 'border-neutral-800 hover:border-neutral-700 bg-[#14151a]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex -space-x-1">
                          <span
                            className="w-4 h-4 rounded-full border border-black/20"
                            style={{ backgroundColor: trim.primaryLeatherHex }}
                          />
                          <span
                            className="w-4 h-4 rounded-full border border-black/20"
                            style={{ backgroundColor: trim.secondaryLeatherHex }}
                          />
                        </div>
                        <div>
                          <div className="text-xs font-bold">{trim.name}</div>
                          <div className="text-[11px] text-neutral-400">
                            {formatCurrency(
                              config.currency === 'VND' ? trim.priceVND : trim.priceUSD,
                              config.currency,
                              config.language
                            )}
                          </div>
                        </div>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-lambo-primary" />}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Scissor Doors Toggle */}
            <div className="pt-2">
              <button
                onClick={() => onUpdateConfig({ doorsOpen: !config.doorsOpen })}
                className={`w-full py-3 px-4 border text-xs font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                  config.doorsOpen
                    ? 'bg-lambo-primary text-lambo-bold-black border-lambo-primary font-extrabold'
                    : isLight
                    ? 'border-neutral-300 text-neutral-800 hover:bg-neutral-100'
                    : 'border-neutral-700 text-neutral-200 hover:bg-white/5'
                }`}
              >
                <span>{config.doorsOpen ? 'ĐÓNG CỬA CẮT KÉO' : 'MỞ CỬA CẮT KÉO'}</span>
              </button>
            </div>
          </div>
        )}

        {/* =========================================================================
            STEP 03: OPTIONS (Specs & Telemetry from TenDuAn)
            ========================================================================= */}
        {currentStep === '03 OPTIONS' && (
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between text-xs font-mono uppercase tracking-[0.18em] mb-1">
                <span className={isLight ? 'text-neutral-500 font-semibold' : 'text-neutral-400 font-semibold'}>
                  03 / TÙY CHỌN
                </span>
                <span className={isLight ? 'text-neutral-400' : 'text-neutral-500'}>
                  3 / 4
                </span>
              </div>
              <h2
                className="text-3xl font-black uppercase tracking-[0.08em] leading-tight font-barlow"
              >
                HIỆU NĂNG & CÔNG NGHỆ.
              </h2>
            </div>

            {/* Powertrain & Telemetry Highlights (From TenDuAn) */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className={`p-3 border ${isLight ? 'bg-neutral-50 border-neutral-200' : 'bg-[#14151a] border-neutral-800'}`}>
                <div className="text-xl font-black text-lambo-primary leading-none">1015 CV</div>
                <div className="text-[10px] font-mono text-neutral-400 mt-1 uppercase">Tổng công suất</div>
              </div>
              <div className={`p-3 border ${isLight ? 'bg-neutral-50 border-neutral-200' : 'bg-[#14151a] border-neutral-800'}`}>
                <div className="text-xl font-black text-lambo-primary leading-none">2.5 s</div>
                <div className="text-[10px] font-mono text-neutral-400 mt-1 uppercase">0-100 KM/H</div>
              </div>
              <div className={`p-3 border ${isLight ? 'bg-neutral-50 border-neutral-200' : 'bg-[#14151a] border-neutral-800'}`}>
                <div className="text-xl font-black text-lambo-primary leading-none">&gt;350 KM/H</div>
                <div className="text-[10px] font-mono text-neutral-400 mt-1 uppercase">Tốc độ tối đa</div>
              </div>
              <div className={`p-3 border ${isLight ? 'bg-neutral-50 border-neutral-200' : 'bg-[#14151a] border-neutral-800'}`}>
                <div className="text-xl font-black text-lambo-primary leading-none">10.000 VÒNG/PHÚT</div>
                <div className="text-[10px] font-mono text-neutral-400 mt-1 uppercase">Vòng tua tối đa</div>
              </div>
            </div>

            {/* V12 Sound Engine Controls */}
            <div className="space-y-2 pt-1">
              <span
                className="text-sm font-extrabold uppercase tracking-[0.16em] block font-barlow"
              >
                MÔ PHỎNG ÂM THANH V12
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    if (config.engineStarted) {
                      stopV12Engine();
                      onUpdateConfig({ engineStarted: false });
                    } else {
                      startV12Engine(() => onUpdateConfig({ engineStarted: true }));
                      onUpdateConfig({ engineStarted: true });
                    }
                  }}
                  className={`flex-1 py-2.5 px-3 border text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer ${
                    config.engineStarted
                      ? 'bg-lambo-primary text-lambo-bold-black border-lambo-primary font-extrabold'
                      : isLight
                      ? 'border-neutral-300 text-neutral-800 hover:bg-neutral-100'
                      : 'border-neutral-700 text-neutral-200 hover:bg-white/5'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>{config.engineStarted ? 'TẮT MÁY V12' : 'KHỞI ĐỘNG V12'}</span>
                </button>

                {config.engineStarted && (
                  <button
                    onClick={() => revV12Engine()}
                    className="px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider cursor-pointer font-barlow"
                  >
                    NẸT GA 7800
                  </button>
                )}
              </div>
            </div>

            {/* Headlights Toggle */}
            <div className="pt-1">
              <button
                onClick={() => onUpdateConfig({ lightsOn: !config.lightsOn })}
                className={`w-full py-2.5 px-4 border text-xs font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                  config.lightsOn
                    ? 'bg-neutral-800 text-white border-neutral-700'
                    : isLight
                    ? 'border-neutral-300 text-neutral-800'
                    : 'border-neutral-700 text-neutral-300'
                } font-barlow`}
              >
                <Eye className="w-3.5 h-3.5 text-lambo-primary" />
                <span>{config.lightsOn ? 'ĐÈN PHA ĐANG BẬT' : 'ĐÈN PHA ĐANG TẮT'}</span>
              </button>
            </div>
          </div>
        )}

        {/* =========================================================================
            STEP 04: SUMMARY (Showroom from TenDuAn)
            ========================================================================= */}
        {currentStep === '04 SUMMARY' && (
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between text-xs font-mono uppercase tracking-[0.18em] mb-1">
                <span className={isLight ? 'text-neutral-500 font-semibold' : 'text-neutral-400 font-semibold'}>
                  04 / TỔNG KẾT
                </span>
                <span className={isLight ? 'text-neutral-400' : 'text-neutral-500'}>
                  4 / 4
                </span>
              </div>
              <h2
                className="text-3xl font-black uppercase tracking-[0.08em] leading-tight font-barlow"
              >
                CẤU HÌNH CỦA BẠN.
              </h2>
            </div>

            {/* Build Spec Rows */}
            <div className={`p-4 border space-y-2.5 text-xs ${isLight ? 'bg-neutral-50 border-neutral-200' : 'bg-[#14151a] border-neutral-800'}`}>
              <div className="flex justify-between">
                <span className="text-neutral-400">Màu sơn ngoại thất</span>
                <span className="font-bold">{config.exteriorColor.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Mâm xe</span>
                <span className="font-bold">{config.rim.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Kẹp phanh</span>
                <span className="font-bold">{config.caliper.name}</span>
              </div>
              {config.tire && (
                <div className="flex justify-between">
                  <span className="text-neutral-400">Lốp xe</span>
                  <span className="font-bold">{config.tire.name}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-neutral-400">Ốp ngoại thất</span>
                <span className="font-bold">{CARBON_LOWER_OPTIONS.find((c) => c.id === config.carbonLower)?.name || 'Nero / đen bóng'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Nội thất</span>
                <span className="font-bold">{config.interiorTrim.name}</span>
              </div>
              <div className="pt-2 border-t border-white/10 flex justify-between text-sm">
                <span className="font-bold">Tổng giá dự kiến</span>
                <span className="font-bold font-mono text-lambo-primary">
                  {formatCurrency(breakdown.totalPrice, config.currency, config.language, true)}
                </span>
              </div>
            </div>

            {/* Select Dealership (From TenDuAn) */}
            <div className="space-y-2">
              <span
                className="text-sm font-extrabold uppercase tracking-[0.16em] flex items-center gap-1.5 font-barlow"
              >
                <MapPin className="w-3.5 h-3.5 text-lambo-primary" />
                <span>CHỌN SHOWROOM TƯ VẤN</span>
              </span>
              {showroomsLoading && (
                <p className={`text-xs ${isLight ? 'text-neutral-500' : 'text-[#9ea39b]'}`}>Đang tải danh sách showroom...</p>
              )}
              {showroomsError && (
                <p role="alert" className="text-xs text-red-400">Không tải được danh sách showroom.</p>
              )}
              {!showroomsLoading && !showroomsError && showrooms.length === 0 && (
                <p className={`text-xs ${isLight ? 'text-neutral-500' : 'text-[#9ea39b]'}`}>Hiện chưa có showroom nào đang hoạt động.</p>
              )}
              <div className="space-y-1.5">
                {showrooms.map((s) => (
                  <button
                    key={s.maShowroom}
                    type="button"
                    aria-pressed={activeShowroom === s.maShowroom}
                    onClick={() => onSelectShowroom(s.maShowroom)}
                    className={`w-full p-2.5 text-left border text-xs flex items-center justify-between cursor-pointer transition-colors ${
                      activeShowroom === s.maShowroom
                        ? 'border-lambo-primary bg-lambo-primary/10 font-bold'
                        : isLight
                        ? 'border-neutral-200 hover:border-neutral-400 bg-white'
                        : 'border-neutral-800 hover:border-neutral-700 bg-[#121318]'
                    }`}
                  >
                    <div>
                      <div>{s.tenShowroom}</div>
                      <div className="text-[10px] text-neutral-400">{s.diaChi}</div>
                      <div className="text-[10px] text-neutral-400">
                        {s.gioMoCua.slice(0, 5)} - {s.gioDongCua.slice(0, 5)} · {s.soDienThoai}
                      </div>
                    </div>
                    {activeShowroom === s.maShowroom && <Check className="w-4 h-4 shrink-0 text-lambo-primary" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

