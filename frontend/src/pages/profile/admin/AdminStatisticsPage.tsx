import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useAuth } from '../../../contexts/AuthContext'
import { useToast } from '../../../contexts/ToastContext'
import { ConfirmDialog } from '../../../components/feedback'
import { adminStatisticsApi } from '../../../features/profile/admin/statistics/api'
import type {
  AccountStatisticsResponse,
  AppointmentStatisticsResponse,
  AppointmentStatusSummary,
  CatalogStatisticsResponse,
  ConfigurationStatisticsResponse,
  OverviewStatisticsResponse,
} from '../../../features/profile/admin/statistics/types'

// Danh sách 5 tab thống kê mặc định; với ADMIN_QUAN_LY_SHOWROOM chỉ hiển thị 2 tab đầu
const ALL_TABS = [
  { key: 'overview', label: 'Tổng quan', title: 'TỔNG QUAN HOẠT ĐỘNG', nodeId: '523:6027' },
  { key: 'appointments', label: 'Lịch hẹn & điều chuyển', title: 'LỊCH HẸN & ĐIỀU CHUYỂN', nodeId: '529:6062' },
  { key: 'configurations', label: 'Cấu hình xe', title: 'CẤU HÌNH XE', nodeId: '529:16196' },
  { key: 'catalog', label: 'Danh mục & kho', title: 'DANH MỤC & KHO', nodeId: '529:16526' },
  { key: 'accounts', label: 'Tài khoản & nội dung', title: 'TÀI KHOẢN & NỘI DUNG', nodeId: '529:16856' },
] as const

const panel = 'stat-panel border border-lambo-pressed bg-lambo-tertiary p-6'
const heading = 'font-barlow text-[28px] font-semibold leading-8 text-lambo-secondary'
const subtitle = 'mt-1.5 text-sm leading-5 text-lambo-hover'
const overline = 'text-xs font-semibold tracking-[0.08em] text-lambo-hover'

/** Định dạng số nguyên theo chuẩn Việt Nam (dấu chấm ngăn cách hàng nghìn). */
const fmtNum = (n: number | null | undefined) =>
  n == null ? '0' : new Intl.NumberFormat('vi-VN').format(n)

/** Rút gọn số tiền VND sang tỷ ₫ / triệu ₫ để hiển thị gọn trên thẻ KPI. */
const fmtVndShort = (amount: number) => {
  if (amount >= 1_000_000_000) {
    return `${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(amount / 1_000_000_000)} tỷ ₫`
  }
  if (amount >= 1_000_000) {
    return `${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(amount / 1_000_000)} tr ₫`
  }
  return `${fmtNum(amount)} ₫`
}

function PanelTitle({ title, description }: { title: string; description: string }) {
  return (
    <>
      <h2 className={heading}>{title}</h2>
      <p className={subtitle}>{description}</p>
    </>
  )
}

function KPI({
  label,
  value,
  unit,
  note,
  nodeId,
}: {
  label: string
  value: string
  unit: string
  note: string
  nodeId?: string
}) {
  return (
    <div data-node-id={nodeId} className={`${panel} min-h-[237px] flex flex-col justify-center`}>
      <p className={`${overline} text-lambo-primary`}>{label}</p>
      <p className="mt-4 font-barlow text-5xl font-bold leading-none">{value}</p>
      <p className="mt-4 text-lg font-semibold">{unit}</p>
      <p className="mt-4 border-t border-lambo-pressed pt-4 text-xs">{note}</p>
    </div>
  )
}

function StatusChart({
  summary,
  quarter,
  year,
  nodeId = '528:6210',
}: {
  summary: AppointmentStatusSummary
  quarter: number
  year: number
  nodeId?: string
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const totalRef = useRef<HTMLElement>(null)

  const total = summary.total || 0
  const items = useMemo(
    () => [
      { label: 'Đang chờ', value: summary.choXacNhan, colorClass: 'bg-lambo-primary', hex: '#d8a016' },
      { label: 'Đã xác nhận', value: summary.daXacNhan, colorClass: 'bg-lambo-secondary', hex: '#f7de9f' },
      { label: 'Từ chối', value: summary.tuChoi, colorClass: 'bg-lambo-hover', hex: '#f9ce5c' },
      { label: 'Đã hủy', value: summary.huy, colorClass: 'bg-lambo-pressed', hex: '#9f6b08' },
    ],
    [summary.choXacNhan, summary.daXacNhan, summary.tuChoi, summary.huy]
  )

  const buildGradient = useCallback(
    (progress: number) => {
      if (total <= 0) return '#3b2e13 0 100%'
      let acc = 0
      const stops = items.map((item) => {
        const start = acc
        acc += (item.value / total) * 100 * progress
        return `${item.hex} ${start.toFixed(1)}% ${acc.toFixed(1)}%`
      })
      if (acc < 100) {
        stops.push(`#3b2e13 ${acc.toFixed(1)}% 100%`)
      }
      return stops.join(', ')
    },
    [items, total]
  )

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      const state = { progress: 0, count: 0 }
      gsap.to(state, {
        progress: 1,
        count: total,
        duration: 0.9,
        ease: 'power3.out',
        onUpdate: () => {
          if (ringRef.current) {
            ringRef.current.style.background = `conic-gradient(${buildGradient(state.progress)})`
          }
          if (totalRef.current) {
            totalRef.current.textContent = fmtNum(Math.round(state.count))
          }
        },
      })

      gsap.from('.stat-legend-item', {
        x: 12,
        opacity: 0,
        duration: 0.45,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      })
    },
    { scope: containerRef, dependencies: [total, quarter, year, buildGradient] }
  )

  return (
    <div ref={containerRef} data-node-id={nodeId} className={`${panel} min-h-[370px]`}>
      <PanelTitle
        title="TRẠNG THÁI LỊCH HẸN"
        description={`${fmtNum(total)} lịch hẹn được tạo trong Quý ${quarter}/${year}`}
      />
      <div className="mt-12 flex flex-wrap items-center justify-between gap-6">
        <div
          ref={ringRef}
          className="relative grid h-[184px] w-[184px] shrink-0 place-items-center rounded-full"
          style={{ background: `conic-gradient(${buildGradient(1)})` }}
        >
          <div className="grid h-[140px] w-[140px] place-content-center rounded-full bg-lambo-tertiary text-center">
            <strong ref={totalRef} className="font-barlow text-4xl font-semibold leading-10">
              {fmtNum(total)}
            </strong>
            <span className="text-xs text-lambo-hover">lịch hẹn</span>
          </div>
        </div>
        <div className="min-w-[150px] flex-1 space-y-5">
          {items.map((item) => (
            <div key={item.label} className="stat-legend-item flex items-center gap-2 text-sm">
              <span className={`h-2 w-2 ${item.colorClass}`} />
              <span className="flex-1">{item.label}</span>
              <span>{fmtNum(item.value)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function TrendChart({
  data,
}: {
  data: OverviewStatisticsResponse
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const maxVal = Math.max(
    10,
    ...data.quarterlyTrend.flatMap((q) =>
      data.showroomScoped ? [q.appointments] : [q.appointments, q.configurations]
    )
  )
  const step = Math.ceil(maxVal / 4 / 10) * 10 || 10
  const yMax = step * 4
  const ticks = [yMax, step * 3, step * 2, step, 0]

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      gsap.from('.stat-bar-y', {
        scaleY: 0,
        transformOrigin: 'bottom',
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform',
      })

      gsap.from('.stat-bar-label', {
        opacity: 0,
        y: 6,
        duration: 0.4,
        stagger: 0.08,
        delay: 0.35,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      })
    },
    { scope: containerRef, dependencies: [data.year, data.quarterlyTrend] }
  )

  return (
    <div ref={containerRef} data-node-id="528:6163" className={`${panel} min-h-[370px] overflow-hidden`}>
      <div className="flex flex-wrap justify-between gap-3">
        <div>
          <PanelTitle
            title="XU HƯỚNG TƯƠNG TÁC"
            description={`4 Quý năm ${data.year} · Số lượng phát sinh mỗi quý`}
          />
        </div>
        <div className="flex gap-5 text-xs">
          <span>
            <i className="mr-2 inline-block h-2.5 w-2.5 bg-lambo-primary" />
            Lịch hẹn
          </span>
          {!data.showroomScoped && (
            <span>
              <i className="mr-2 inline-block h-2.5 w-2.5 bg-lambo-secondary" />
              Cấu hình xe
            </span>
          )}
        </div>
      </div>
      <div className="mt-5 flex h-[235px] gap-2">
        <div className="flex flex-col justify-between pb-7 text-xs text-lambo-hover">
          {ticks.map((n) => (
            <span key={n}>{fmtNum(n)}</span>
          ))}
        </div>
        <div className="relative flex flex-1 items-end justify-around border-b border-lambo-pressed pb-7">
          <div className="pointer-events-none absolute inset-x-0 bottom-7 top-2 flex flex-col justify-between">
            {[0, 1, 2, 3, 4].map((n) => (
              <div key={n} className="border-t border-lambo-pressed" />
            ))}
          </div>
          {data.quarterlyTrend.map((q) => (
            <div key={q.quarter} className="relative flex h-full w-[16%] items-end justify-center gap-1 sm:gap-2">
              <div
                className="stat-bar-y relative w-6 bg-lambo-primary sm:w-8"
                style={{ height: `${(q.appointments / yMax) * 100}%` }}
              >
                <span className="stat-bar-label absolute -top-5 left-1/2 -translate-x-1/2 text-xs">
                  {fmtNum(q.appointments)}
                </span>
              </div>
              {!data.showroomScoped && (
                <div
                  className="stat-bar-y relative w-6 bg-lambo-secondary sm:w-8"
                  style={{ height: `${(q.configurations / yMax) * 100}%` }}
                >
                  <span className="stat-bar-label absolute -top-5 left-1/2 -translate-x-1/2 text-xs">
                    {fmtNum(q.configurations)}
                  </span>
                </div>
              )}
              <span className="absolute -bottom-7 whitespace-nowrap text-xs text-lambo-hover">{q.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function BarRows({ rows }: { rows: { label: string; value: string; percentage: number; detail?: string }[] }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (rows.length === 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      gsap.from('.stat-bar-x', {
        scaleX: 0,
        transformOrigin: 'left',
        duration: 0.65,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform',
      })
    },
    { scope: containerRef, dependencies: [rows] }
  )

  if (rows.length === 0) {
    return <p className="mt-6 text-sm text-lambo-hover">Chưa có dữ liệu trong quý này.</p>
  }
  return (
    <div ref={containerRef} className="mt-6 space-y-5">
      {rows.map((row, i) => (
        <div
          key={row.label + (row.detail ?? '')}
          className="grid grid-cols-[minmax(100px,1fr)_minmax(70px,1fr)_auto] items-center gap-3 text-sm"
        >
          <span>
            {row.label}
            {row.detail && <small className="ml-3 text-lambo-hover">{row.detail}</small>}
          </span>
          <div className="h-1.5 bg-lambo-bold-black">
            <div
              className={`stat-bar-x h-full ${i === 0 ? 'bg-lambo-primary' : 'bg-lambo-hover'}`}
              style={{ width: `${Math.min(100, Math.max(0, row.percentage))}%` }}
            />
          </div>
          <span>{row.value}</span>
        </div>
      ))}
    </div>
  )
}

function SummarySection({ data }: { data: OverviewStatisticsResponse }) {
  const kpiCards = [
    {
      label: 'KHÁCH HÀNG',
      value: fmtNum(data.totalCustomers),
      unit: 'khách hàng',
      note: `+${fmtNum(data.newCustomersInQuarter)} trong Quý ${data.quarter}`,
      nodeId: '528:6133',
    },
    {
      label: 'LỊCH HẸN',
      value: fmtNum(data.totalAppointmentsInQuarter),
      unit: `lịch hẹn Quý ${data.quarter}`,
      note: `${fmtNum(data.pendingAppointmentsCount)} chờ · ${fmtNum(data.upcomingConfirmedCount)} sắp diễn ra`,
      nodeId: '528:6139',
    },
    ...(!data.showroomScoped
      ? [
          {
            label: 'CẤU HÌNH XE',
            value: fmtNum(data.totalConfigurations),
            unit: 'cấu hình đã tạo',
            note: `${fmtNum(data.newConfigurationsInQuarter)} cấu hình mới / Quý ${data.quarter}`,
            nodeId: '528:6145',
          },
          {
            label: 'DANH MỤC XE',
            value: `${fmtNum(data.activeCars)} / ${fmtNum(data.activeSeries)}`,
            unit: 'mẫu / dòng đang bán',
            note: `${fmtNum(data.totalCars)} mẫu trong danh mục`,
            nodeId: '528:6151',
          },
        ]
      : []),
    {
      label: 'SHOWROOM',
      value: fmtNum(data.activeShowrooms),
      unit: 'showroom hoạt động',
      note: `${fmtNum(data.totalDealers)} nhân viên / Dealer`,
      nodeId: '528:6157',
    },
  ]

  return (
    <section className="space-y-6">
      <div className={`grid gap-6 sm:grid-cols-2 ${data.showroomScoped ? 'lg:grid-cols-3' : 'lg:grid-cols-5'}`}>
        {kpiCards.map((item) => (
          <KPI key={item.label} {...item} />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.87fr)_minmax(340px,1fr)]">
        <TrendChart data={data} />
        <StatusChart summary={data.statusSummary} quarter={data.quarter} year={data.year} />
      </div>
      <div data-node-id="529:17176" className={`${panel} !py-3`}>
        <p className={overline}>CẦN XỬ LÝ</p>
        <p className="mt-1">
          {fmtNum(data.pendingAppointmentsCount)} lịch hẹn chờ phân công · {fmtNum(data.pendingTransfersCount)} yêu cầu điều chuyển chờ duyệt
        </p>
      </div>
    </section>
  )
}

function AppointmentSection({ data }: { data: AppointmentStatisticsResponse }) {
  const navigate = useNavigate()
  const maxShowroom = Math.max(1, ...data.byShowroom.map((s) => s.count))
  const maxDealer = Math.max(1, ...data.byDealer.map((d) => d.count))
  const topShowroom = data.byShowroom[0]

  return (
    <section className="space-y-6">
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(340px,1fr)]">
        <div data-node-id="529:6172" className={`${panel} min-h-[432px]`}>
          <PanelTitle
            title="CẦN XỬ LÝ"
            description={`${fmtNum(data.pendingAppointmentsCount)} lịch hẹn chờ phân công · ${fmtNum(data.pendingTransfersCount)} yêu cầu điều chuyển chờ duyệt`}
          />
          <div className="mt-5">
            {data.queue.length === 0 ? (
              <p className="py-6 text-sm text-lambo-hover">Không có lịch hẹn hoặc yêu cầu điều chuyển đang chờ.</p>
            ) : (
              data.queue.map((item) => (
                <div
                  key={`${item.type}-${item.code}`}
                  className="flex flex-wrap items-center justify-between gap-3 border-b border-lambo-pressed py-4"
                >
                  <div>
                    <p>{item.title}</p>
                    <p className="mt-1 text-sm text-lambo-hover">{item.detail}</p>
                  </div>
                  <button
                    onClick={() => navigate('/my-space/admin/appointments')}
                    className="h-10 min-w-[150px] bg-lambo-primary px-5 text-sm font-semibold text-lambo-bold-black hover:bg-lambo-hover"
                  >
                    PHÂN CÔNG
                  </button>
                </div>
              ))
            )}
          </div>
          <p className="mt-6 text-xs text-lambo-hover">
            Điều chuyển Quý {data.quarter}/{data.year}: {fmtNum(data.transferSummary.pending)} chờ duyệt /{' '}
            {fmtNum(data.transferSummary.approved)} đã duyệt / {fmtNum(data.transferSummary.rejected)} từ chối
          </p>
        </div>
        <StatusChart summary={data.statusSummary} quarter={data.quarter} year={data.year} nodeId="529:6120" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div data-node-id="529:6188" className={`${panel} min-h-[308px]`}>
          <PanelTitle
            title="LỊCH HẸN THEO SHOWROOM"
            description={
              topShowroom
                ? `${fmtNum(data.statusSummary.total)} lịch hẹn · ${topShowroom.tenShowroom} có lượng đặt lịch cao nhất`
                : `${fmtNum(data.statusSummary.total)} lịch hẹn trong Quý ${data.quarter}`
            }
          />
          <BarRows
            rows={data.byShowroom.map((s) => ({
              label: s.tenShowroom,
              value: fmtNum(s.count),
              percentage: (s.count / maxShowroom) * 100,
            }))}
          />
        </div>
        <div data-node-id="529:6207" className={`${panel} min-h-[308px]`}>
          <PanelTitle
            title="HIỆU SUẤT PHÂN CÔNG DEALER"
            description={`${fmtNum(data.confirmedAppointmentsCount)} lịch đã xác nhận · ${fmtNum(data.totalDealers)} Dealer trong phạm vi`}
          />
          <BarRows
            rows={data.byDealer.map((d) => ({
              label: d.hoTen,
              detail: d.tenShowroom,
              value: `${fmtNum(d.count)} lịch`,
              percentage: (d.count / maxDealer) * 100,
            }))}
          />
          {data.otherDealersAppointmentsCount > 0 && (
            <p className="mt-4 text-xs text-lambo-hover">
              Các Dealer còn lại đang phụ trách tổng cộng {fmtNum(data.otherDealersAppointmentsCount)} lịch hẹn.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

function ConfigurationSection({ data }: { data: ConfigurationStatisticsResponse }) {
  const containerRef = useRef<HTMLElement>(null)
  const maxConfig = Math.max(1, ...data.topModels.map((m) => m.configCount))

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      gsap.from('.stat-bar-x', {
        scaleX: 0,
        transformOrigin: 'left',
        duration: 0.65,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform',
      })
    },
    { scope: containerRef, dependencies: [data.quarter, data.year, data.topModels] }
  )

  return (
    <section ref={containerRef} className="grid items-start gap-6 lg:grid-cols-[minmax(0,520px)_minmax(0,626px)]">
      <div data-node-id="529:16275" className={`${panel} min-h-[432px]`}>
        <PanelTitle
          title="TOP 5 MẪU XE ĐƯỢC QUAN TÂM"
          description={`Xếp theo số cấu hình · Quý ${data.quarter}/${data.year}`}
        />
        <div className="mt-6 grid grid-cols-[1fr_75px_65px] text-xs font-semibold tracking-wider">
          <span>MẪU XE</span>
          <span>CẤU HÌNH</span>
          <span>LỊCH HẸN</span>
        </div>
        <div className="mt-4 space-y-4">
          {data.topModels.length === 0 ? (
            <p className="text-sm text-lambo-hover">Chưa có cấu hình nào trong quý này.</p>
          ) : (
            data.topModels.map((m, i) => (
              <div key={m.maXe} className="grid grid-cols-[1fr_75px_65px] text-sm">
                <div className="flex gap-3">
                  <span className="text-xs text-lambo-hover">0{i + 1}</span>
                  <div className="flex-1 pr-4">
                    <span>{m.tenPhienBan}</span>
                    <div className="stat-bar-x mt-1 h-1 bg-lambo-hover" style={{ width: `${(m.configCount / maxConfig) * 100}%` }} />
                  </div>
                </div>
                <span>{fmtNum(m.configCount)}</span>
                <span>{fmtNum(m.appointmentCount)}</span>
              </div>
            ))
          )}
        </div>
      </div>
      <div className="space-y-6">
        <div data-node-id="529:16361" className={`${panel} min-h-[346px]`}>
          <PanelTitle
            title="TÙY CHỌN CẤU HÌNH PHỔ BIẾN"
            description={`Lựa chọn dẫn đầu trong ${fmtNum(data.totalConfigurationsInQuarter)} cấu hình Quý ${data.quarter}`}
          />
          <div className="mt-4">
            {data.popularOptions.length === 0 ? (
              <p className="text-sm text-lambo-hover">Chưa có dữ liệu tùy chọn trong quý này.</p>
            ) : (
              data.popularOptions.map((opt) => (
                <div
                  key={opt.groupName}
                  className="grid grid-cols-[110px_1fr_auto] items-center gap-2 border-b border-lambo-pressed py-4 last:border-0"
                >
                  <span className={overline}>{opt.groupName}</span>
                  <span>{opt.optionName}</span>
                  <span className="text-sm">
                    {fmtNum(opt.count)} · {opt.percentage}%
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
        <div data-node-id="529:16379" className={`${panel} min-h-[346px]`}>
          <PanelTitle
            title="GIÁ TRỊ & CHIA SẺ CẤU HÌNH"
            description={`Giá ước tính · Quý ${data.quarter}/${data.year} · Không phải doanh thu`}
          />
          <div className="mt-5 grid grid-cols-2 gap-4">
            <div>
              <strong className="font-barlow text-4xl font-semibold">{fmtVndShort(data.averageValue)}</strong>
              <p className="text-sm text-lambo-hover">Giá trị cấu hình trung bình</p>
            </div>
            <div>
              <strong className="font-barlow text-4xl font-semibold">{fmtVndShort(data.totalValue)}</strong>
              <p className="text-sm text-lambo-hover">
                Tổng giá trị {fmtNum(data.totalConfigurationsInQuarter)} cấu hình
              </p>
            </div>
          </div>
          <div className="mt-7 space-y-5">
            {[
              ['Có mã chia sẻ', `${fmtNum(data.sharedCount)} / ${fmtNum(data.totalConfigurationsInQuarter)} · ${data.sharedPercentage}%`, data.sharedPercentage],
              ['Đính kèm lịch hẹn', `${fmtNum(data.attachedToAppointmentCount)} / ${fmtNum(data.totalConfigurationsInQuarter)} · ${data.attachedPercentage}%`, data.attachedPercentage],
            ].map(([label, value, percent]) => (
              <div key={String(label)}>
                <div className="flex justify-between gap-4 text-sm">
                  <span>{label}</span>
                  <span>{value}</span>
                </div>
                <div className="mt-2 h-1.5 bg-lambo-bold-black">
                  <div className="stat-bar-x h-full bg-lambo-primary" style={{ width: `${Math.min(100, Number(percent))}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function ModelSection({ data }: { data: CatalogStatisticsResponse }) {
  return (
    <section className="grid items-start gap-6 lg:grid-cols-3">
      <div data-node-id="529:16724" className={`${panel} min-h-[388px]`}>
        <PanelTitle
          title="DANH MỤC XE & KHO"
          description={`${fmtNum(data.totalCars)} mẫu xe · ${fmtNum(data.activeSeries)} dòng xe`}
        />
        <div className="mt-5 grid grid-cols-2 gap-4">
          <div>
            <strong className="font-barlow text-4xl font-semibold">{fmtNum(data.activeCars)}</strong>
            <p className="text-xs text-lambo-hover">Đang hiển thị</p>
          </div>
          <div>
            <strong className="font-barlow text-4xl font-semibold">{fmtNum(data.draftCars)}</strong>
            <p className="text-xs text-lambo-hover">Bản nháp</p>
          </div>
        </div>
        <div className="mt-5 border-t border-lambo-pressed pt-4">
          <p className={overline}>MẪU XE THEO DÒNG</p>
          <p className="mt-3 text-sm leading-6">
            {data.carsBySeries.map((s) => `${s.tenDongXe} ${s.count}`).join('  ·  ')}
          </p>
          <p className={`${overline} mt-6`}>TÙY CHỌN & PHỤ TÙNG</p>
          <p className="mt-3 text-sm text-lambo-hover">
            Tùy chọn: {fmtNum(data.availableOptions)} khả dụng / {fmtNum(data.hiddenOptions)} tạm ẩn
          </p>
          <p className="mt-2 text-sm text-lambo-hover">Phụ tùng cơ bản: {fmtNum(data.availableParts)} mục</p>
        </div>
      </div>
      <div className="space-y-6 lg:col-span-2">
        <div className="grid gap-6 sm:grid-cols-2">
          <KPI
            label="DANH MỤC XE"
            value={`${fmtNum(data.activeCars)} / ${fmtNum(data.activeSeries)}`}
            unit="mẫu / dòng đang bán"
            note={`${fmtNum(data.totalCars)} mẫu trong danh mục`}
            nodeId="529:16535"
          />
          <KPI
            label="SHOWROOM"
            value={fmtNum(data.activeShowrooms)}
            unit="showroom hoạt động"
            note={`${fmtNum(data.totalDealers)} nhân viên / Dealer`}
            nodeId="529:16536"
          />
        </div>
        <div data-node-id="529:17308" className="bg-lambo-tertiary p-6 border border-lambo-pressed">
          <h2 className={heading}>TÌNH TRẠNG KHẢ DỤNG</h2>
          <p className="mt-2 text-lambo-hover">
            {fmtNum(data.availableOptions)} tùy chọn và {fmtNum(data.availableParts)} phụ tùng cơ bản khả dụng.
            <br />
            {fmtNum(data.hiddenOptions)} tùy chọn đang tạm ẩn.
          </p>
        </div>
      </div>
    </section>
  )
}

function CustomerSection({ data }: { data: AccountStatisticsResponse }) {
  return (
    <section className="grid items-start gap-6 lg:grid-cols-3">
      <div data-node-id="529:17069" className={`${panel} min-h-[348px]`}>
        <PanelTitle
          title="TÀI KHOẢN & VAI TRÒ"
          description={`${fmtNum(data.totalAccounts)} tài khoản toàn hệ thống`}
        />
        <div className="mt-6 space-y-3">
          {[
            ['Customer', fmtNum(data.customerCount)],
            ['Dealer', fmtNum(data.dealerCount)],
            ['Admin', fmtNum(data.adminCount)],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between">
              <span>{label}</span>
              <span>{value}</span>
            </div>
          ))}
        </div>
        <div className="mt-5 border-t border-lambo-pressed pt-4">
          <p className={overline}>TRẠNG THÁI TÀI KHOẢN</p>
          {[
            ['Đang hoạt động', fmtNum(data.activeAccounts)],
            ['Bị khóa', fmtNum(data.lockedAccounts)],
          ].map(([label, value]) => (
            <div key={label} className="mt-3 flex justify-between text-sm">
              <span className="text-lambo-hover">{label}</span>
              <span>{value}</span>
            </div>
          ))}
        </div>
      </div>
      <KPI
        label="KHÁCH HÀNG"
        value={fmtNum(data.totalCustomers)}
        unit="khách hàng"
        note={`+${fmtNum(data.newCustomersInQuarter)} trong Quý ${data.quarter}/${data.year}`}
        nodeId="529:16862"
      />
      <KPI
        label="TÀI KHOẢN MỚI"
        value={fmtNum(data.newCustomersInQuarter)}
        unit={`đăng ký trong Quý ${data.quarter}`}
        note={`Năm ${data.year} · Vai trò Customer`}
        nodeId="529:17354"
      />
    </section>
  )
}

export default function AdminStatisticsPage() {
  const { user } = useAuth()
  const toast = useToast()
  const isShowroomAdmin = user?.vaiTro === 'ADMIN_QUAN_LY_SHOWROOM'
  const visibleTabs = useMemo(
    () => (isShowroomAdmin ? ALL_TABS.slice(0, 2) : ALL_TABS),
    [isShowroomAdmin]
  )

  const now = new Date()
  const currentYear = now.getFullYear()
  const currentQuarter = Math.floor(now.getMonth() / 3) + 1

  const [active, setActive] = useState(0)
  const [quarter, setQuarter] = useState(currentQuarter)
  const [year, setYear] = useState(currentYear)
  const [refreshTick, setRefreshTick] = useState(0)

  // Cache dữ liệu từng tab theo khóa (tab + quý + năm) để chuyển tab không gọi lại API
  const cacheRef = useRef<{
    overview: Record<string, OverviewStatisticsResponse>
    appointments: Record<string, AppointmentStatisticsResponse>
    configurations: Record<string, ConfigurationStatisticsResponse>
    catalog: CatalogStatisticsResponse | null
    accounts: Record<string, AccountStatisticsResponse>
  }>({
    overview: {},
    appointments: {},
    configurations: {},
    catalog: null,
    accounts: {},
  })

  const [overview, setOverview] = useState<OverviewStatisticsResponse | null>(null)
  const [appointments, setAppointments] = useState<AppointmentStatisticsResponse | null>(null)
  const [configurations, setConfigurations] = useState<ConfigurationStatisticsResponse | null>(null)
  const [catalog, setCatalog] = useState<CatalogStatisticsResponse | null>(null)
  const [accounts, setAccounts] = useState<AccountStatisticsResponse | null>(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [exportDialogOpen, setExportDialogOpen] = useState(false)
  const [exporting, setExporting] = useState(false)

  const activeTab = visibleTabs[active] ?? visibleTabs[0]
  const periodKey = `${quarter}-${year}`

  useEffect(() => {
    if (active >= visibleTabs.length) {
      setActive(0)
    }
  }, [active, visibleTabs.length])

  useEffect(() => {
    let cancelled = false
    const cache = cacheRef.current

    // Kiểm tra cache trước: nếu đã có dữ liệu thì hiển thị ngay, không gọi lại API
    if (activeTab.key === 'overview' && cache.overview[periodKey]) {
      setOverview(cache.overview[periodKey])
      setError(null)
      setLoading(false)
      return
    }
    if (activeTab.key === 'appointments' && cache.appointments[periodKey]) {
      setAppointments(cache.appointments[periodKey])
      setError(null)
      setLoading(false)
      return
    }
    if (activeTab.key === 'configurations' && cache.configurations[periodKey]) {
      setConfigurations(cache.configurations[periodKey])
      setError(null)
      setLoading(false)
      return
    }
    if (activeTab.key === 'catalog' && cache.catalog) {
      setCatalog(cache.catalog)
      setError(null)
      setLoading(false)
      return
    }
    if (activeTab.key === 'accounts' && cache.accounts[periodKey]) {
      setAccounts(cache.accounts[periodKey])
      setError(null)
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    const load = async () => {
      try {
        switch (activeTab.key) {
          case 'overview': {
            const res = await adminStatisticsApi.getOverview(quarter, year)
            cache.overview[periodKey] = res
            if (!cancelled) setOverview(res)
            break
          }
          case 'appointments': {
            const res = await adminStatisticsApi.getAppointments(quarter, year)
            cache.appointments[periodKey] = res
            if (!cancelled) setAppointments(res)
            break
          }
          case 'configurations': {
            const res = await adminStatisticsApi.getConfigurations(quarter, year)
            cache.configurations[periodKey] = res
            if (!cancelled) setConfigurations(res)
            break
          }
          case 'catalog': {
            const res = await adminStatisticsApi.getCatalog()
            cache.catalog = res
            if (!cancelled) setCatalog(res)
            break
          }
          case 'accounts': {
            const res = await adminStatisticsApi.getAccounts(quarter, year)
            cache.accounts[periodKey] = res
            if (!cancelled) setAccounts(res)
            break
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Không thể tải dữ liệu thống kê')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [activeTab.key, quarter, year, periodKey, refreshTick])

  /** Xóa cache của tab hiện tại và gọi lại API để lấy số liệu mới nhất. */
  const handleRefresh = useCallback(() => {
    const cache = cacheRef.current
    switch (activeTab.key) {
      case 'overview':
        delete cache.overview[periodKey]
        break
      case 'appointments':
        delete cache.appointments[periodKey]
        break
      case 'configurations':
        delete cache.configurations[periodKey]
        break
      case 'catalog':
        cache.catalog = null
        break
      case 'accounts':
        delete cache.accounts[periodKey]
        break
    }
    setRefreshTick((t) => t + 1)
  }, [activeTab.key, periodKey])

  /** Gọi API backend xuất file báo cáo PDF kèm bộ lọc hiện tại và tự động tải về máy. */
  const handleExportPdf = useCallback(async () => {
    setExporting(true)
    try {
      const { blob, filename } = await adminStatisticsApi.exportPdf(quarter, year, activeTab.key)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      toast.success(`Đã tải xuống ${filename}`, 'Xuất báo cáo PDF')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể xuất báo cáo PDF'
      toast.error(msg, 'Lỗi xuất báo cáo')
    } finally {
      setExporting(false)
    }
  }, [quarter, year, activeTab.key, toast])

  const yearOptions = [currentYear, currentYear - 1, currentYear - 2]
  const pageRef = useRef<HTMLElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      gsap.from('.stat-header, .stat-tablist', {
        y: 16,
        opacity: 0,
        duration: 0.5,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
    },
    { scope: pageRef }
  )

  useGSAP(
    () => {
      if (loading || error || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      const panels = panelRef.current?.querySelectorAll('.stat-panel')
      if (!panels || panels.length === 0) return

      gsap.from(panels, {
        y: 20,
        opacity: 0,
        duration: 0.45,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
    },
    { scope: panelRef, dependencies: [activeTab.key, quarter, year, loading, error, refreshTick] }
  )

  return (
    <main
      ref={pageRef}
      data-node-id={activeTab.nodeId}
      className="min-h-screen bg-lambo-bold-black px-4 pb-16 pt-7 font-barlow-text text-lambo-secondary sm:px-8"
    >
      <div className="mx-auto max-w-[1276px]">
        <header className="stat-header flex flex-wrap items-start justify-between gap-5">
          <div>
            <p className={overline}>ADMIN / THỐNG KÊ HỆ THỐNG</p>
            <h1 className="mt-1 font-barlow text-[40px] font-bold leading-[1.08] sm:text-5xl">{activeTab.title}</h1>
            <p className="mt-2 text-base text-lambo-hover">
              Quý {quarter}/{year} · {isShowroomAdmin ? 'Showroom được phân công' : 'Toàn hệ thống'}
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <select
              aria-label="Chọn quý"
              value={quarter}
              onChange={(e) => setQuarter(Number(e.target.value))}
              className="h-12 border border-lambo-primary bg-lambo-bold-black px-4 text-sm font-semibold text-lambo-secondary focus:outline-none"
            >
              {[1, 2, 3, 4].map((q) => (
                <option key={q} value={q}>
                  QUÝ {q}
                </option>
              ))}
            </select>
            <select
              aria-label="Chọn năm"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="h-12 border border-lambo-primary bg-lambo-bold-black px-4 text-sm font-semibold text-lambo-secondary focus:outline-none"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  NĂM {y}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className="h-12 border border-lambo-primary px-5 text-sm font-semibold text-lambo-secondary hover:bg-lambo-tertiary disabled:opacity-50"
            >
              LÀM MỚI
            </button>
            <button
              type="button"
              onClick={() => setExportDialogOpen(true)}
              disabled={exporting}
              className="h-12 bg-lambo-primary px-6 text-sm font-semibold text-lambo-bold-black hover:bg-lambo-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {exporting ? 'ĐANG XUẤT PDF...' : 'XUẤT BÁO CÁO PDF'}
            </button>
          </div>
        </header>

        <div
          role="tablist"
          aria-label="Thống kê hệ thống"
          className="stat-tablist mt-8 flex overflow-x-auto border-b border-lambo-pressed"
        >
          {visibleTabs.map((tab, i) => (
            <button
              key={tab.key}
              role="tab"
              aria-selected={active === i}
              onClick={() => setActive(i)}
              className={`min-h-14 min-w-[180px] flex-1 border-b-[3px] px-4 text-sm font-semibold transition-colors ${
                active === i ? 'border-lambo-primary bg-lambo-tertiary' : 'border-transparent hover:bg-lambo-tertiary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div ref={panelRef} role="tabpanel" className="mt-6">
          {error && (
            <div className="mb-6 border border-red-500/50 bg-red-950/30 p-4 text-sm text-red-200">{error}</div>
          )}
          {loading && <div className={`${panel} text-sm text-lambo-hover`}>Đang tải dữ liệu thống kê...</div>}
          {!loading && !error && activeTab.key === 'overview' && overview && <SummarySection data={overview} />}
          {!loading && !error && activeTab.key === 'appointments' && appointments && (
            <AppointmentSection data={appointments} />
          )}
          {!loading && !error && activeTab.key === 'configurations' && configurations && (
            <ConfigurationSection data={configurations} />
          )}
          {!loading && !error && activeTab.key === 'catalog' && catalog && <ModelSection data={catalog} />}
          {!loading && !error && activeTab.key === 'accounts' && accounts && <CustomerSection data={accounts} />}
        </div>
      </div>
      <ConfirmDialog
        isOpen={exportDialogOpen}
        onClose={() => setExportDialogOpen(false)}
        onConfirm={handleExportPdf}
        headerTitle="Xác nhận xuất báo cáo"
        title="Xuất báo cáo thống kê PDF"
        message={`Xác nhận xuất báo cáo thống kê Quý ${quarter}/${year} (${isShowroomAdmin ? 'Phạm vi: Showroom được phân công' : 'Phạm vi: Toàn hệ thống'} · Tab đang xem: ${activeTab.label}) dưới dạng file PDF?`}
        confirmText="Tải xuống PDF"
        cancelText="Hủy"
        variant="warning"
      />
    </main>
  )
}
