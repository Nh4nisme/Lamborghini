import React from 'react';
import type { CarConfiguration } from '../types';
import { CARBON_LOWER_OPTIONS } from '../data/lamborghiniData';
import type { ConfigStep } from './FigmaHeader';
import { Download, ArrowUpRight, RotateCcw } from 'lucide-react';

interface FigmaBottomBarProps {
  modelTitle?: string;
  config: CarConfiguration;
  currentStep: ConfigStep;
  onNextStep: () => void;
  onSave: () => void;
  onReset: () => void;
  theme: 'light' | 'dark';
}

export const FigmaBottomBar: React.FC<FigmaBottomBarProps> = ({
  modelTitle = 'REVUELTO',
  config,
  currentStep,
  onNextStep,
  onSave,
  onReset,
  theme,
}) => {
  const isLight = theme === 'light';

  const getCtaLabel = (): string => {
    switch (currentStep) {
      case '01 EXTERIOR':
        return 'TIẾP TỤC: NỘI THẤT';
      case '02 INTERIOR':
        return 'TIẾP TỤC: TÙY CHỌN';
      case '03 OPTIONS':
        return 'TIẾP TỤC: TỔNG KẾT';
      case '04 SUMMARY':
        return 'XÁC NHẬN & YÊU CẦU BÁO GIÁ';
      default:
        return 'TIẾP TỤC';
    }
  };

  const trimName =
    CARBON_LOWER_OPTIONS.find((c) => c.id === config.carbonLower)?.name || 'Nero / đen bóng';

  return (
    <footer
      className={`w-full border-t flex flex-col gap-3 px-5 lg:px-8 py-4 lg:py-5 select-none z-30 transition-colors duration-200 ${
        isLight
          ? 'bg-[#ffffff] border-[#e5e7eb] text-[#171817]'
          : 'bg-[#101110] border-[#343831] text-[#f5f5f1]'
      }`}
    >
      {/* Row 1: Configuration Summary + Primary Actions */}
      <div className="flex items-center justify-between gap-6 w-full">
        {/* Summary Columns */}
        <div className="flex items-center gap-8 xl:gap-14 min-w-0">
          <div className="flex flex-col gap-0.5 min-w-0">
            <span
              className={`text-xs font-semibold uppercase tracking-[0.96px] leading-4 ${
                isLight ? 'text-neutral-500' : 'text-[#9ea39b]'
              }`}
            >
              CẤU HÌNH CỦA BẠN
            </span>
            <span className="text-xl lg:text-[26px] font-semibold uppercase leading-8 font-barlow truncate">
              {modelTitle}
            </span>
          </div>

          <div className="hidden xl:flex flex-col gap-1 min-w-[140px]">
            <span
              className={`text-xs font-semibold uppercase tracking-[0.96px] leading-4 ${
                isLight ? 'text-neutral-500' : 'text-[#9ea39b]'
              }`}
            >
              MÀU SƠN
            </span>
            <span className="text-base font-normal leading-6 truncate max-w-[180px]">
              {config.exteriorColor.name}
            </span>
          </div>

          <div className="hidden xl:flex flex-col gap-1 min-w-[140px]">
            <span
              className={`text-xs font-semibold uppercase tracking-[0.96px] leading-4 ${
                isLight ? 'text-neutral-500' : 'text-[#9ea39b]'
              }`}
            >
              MÂM XE
            </span>
            <span className="text-base font-normal leading-6 truncate max-w-[180px]">
              {config.rim.name}
            </span>
          </div>

          <div className="hidden xl:flex flex-col gap-1 min-w-[140px]">
            <span
              className={`text-xs font-semibold uppercase tracking-[0.96px] leading-4 ${
                isLight ? 'text-neutral-500' : 'text-[#9ea39b]'
              }`}
            >
              ỐP NGOÀI
            </span>
            <span className="text-base font-normal leading-6 truncate max-w-[180px]">
              {trimName}
            </span>
          </div>
        </div>

        {/* Actions: LƯU + nút vàng chính */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onSave}
            className={`h-11 lg:h-12 px-5 lg:px-6 flex items-center justify-center gap-2.5 text-sm font-semibold uppercase tracking-[0.56px] border transition-colors cursor-pointer ${
              isLight
                ? 'bg-white border-neutral-300 text-[#171817] hover:border-black hover:bg-neutral-50'
                : 'bg-[#101110] border-[#343831] text-[#f5f5f1] hover:border-[#9ea39b] hover:bg-[#191b19]'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>LƯU</span>
          </button>

          <button
            type="button"
            onClick={onNextStep}
            className="h-11 lg:h-12 px-5 lg:px-6 flex items-center justify-center gap-2.5 text-sm font-semibold uppercase tracking-[0.56px] bg-[#eac500] hover:bg-[#f2cf1a] active:bg-[#d8a016] border border-[#d8a016] text-[#171817] transition-colors cursor-pointer"
          >
            <span>{getCtaLabel()}</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Row 2: Disclaimer + Reset Configuration */}
      <div
        className={`flex items-center justify-between gap-4 text-xs leading-4 ${
          isLight ? 'text-neutral-500' : 'text-[#9ea39b]'
        }`}
      >
        <span className="truncate">
          Hình ảnh xe chỉ mang tính minh họa. Màu sắc và trang bị có thể khác theo thị trường.
        </span>

        <button
          type="button"
          onClick={onReset}
          className={`flex items-center gap-1.5 font-semibold uppercase tracking-[0.96px] transition-colors cursor-pointer shrink-0 ${
            isLight ? 'text-neutral-600 hover:text-black' : 'text-[#9ea39b] hover:text-[#f5f5f1]'
          }`}
        >
          <span>ĐẶT LẠI CẤU HÌNH</span>
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </footer>
  );
};
