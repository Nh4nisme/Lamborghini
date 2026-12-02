package com.lamborghini.service;

import tools.jackson.databind.ObjectMapper;
import com.lamborghini.dto.admin.statistics.AccountStatisticsResponse;
import com.lamborghini.dto.admin.statistics.AppointmentStatisticsResponse;
import com.lamborghini.dto.admin.statistics.AppointmentStatisticsResponse.DealerStatItem;
import com.lamborghini.dto.admin.statistics.AppointmentStatisticsResponse.PendingQueueItem;
import com.lamborghini.dto.admin.statistics.AppointmentStatisticsResponse.ShowroomStatItem;
import com.lamborghini.dto.admin.statistics.AppointmentStatisticsResponse.TransferSummary;
import com.lamborghini.dto.admin.statistics.AppointmentStatusSummary;
import com.lamborghini.dto.admin.statistics.CatalogStatisticsResponse;
import com.lamborghini.dto.admin.statistics.CatalogStatisticsResponse.SeriesCarCountItem;
import com.lamborghini.dto.admin.statistics.ConfigurationStatisticsResponse;
import com.lamborghini.dto.admin.statistics.ConfigurationStatisticsResponse.PopularOptionItem;
import com.lamborghini.dto.admin.statistics.ConfigurationStatisticsResponse.TopModelConfigItem;
import com.lamborghini.dto.admin.statistics.OverviewStatisticsResponse;
import com.lamborghini.dto.admin.statistics.OverviewStatisticsResponse.QuarterTrendItem;
import com.lamborghini.entity.TuyChonCauHinh;
import com.lamborghini.enums.TrangThaiDongXe;
import com.lamborghini.enums.TrangThaiLichHen;
import com.lamborghini.enums.TrangThaiShowroom;
import com.lamborghini.enums.TrangThaiTaiKhoan;
import com.lamborghini.enums.TrangThaiTuyChonCauHinh;
import com.lamborghini.enums.TrangThaiXe;
import com.lamborghini.enums.TrangThaiYeuCauDieuChuyen;
import com.lamborghini.enums.VaiTro;
import com.lamborghini.repository.CauHinhRepository;
import com.lamborghini.repository.ChiTietCauHinhRepository;
import com.lamborghini.repository.DongXeRepository;
import com.lamborghini.repository.LichHenRepository;
import com.lamborghini.repository.NhanVienRepository;
import com.lamborghini.repository.PhuTungCoBanRepository;
import com.lamborghini.repository.ShowroomRepository;
import com.lamborghini.repository.TaiKhoanRepository;
import com.lamborghini.repository.TuyChonCauHinhRepository;
import com.lamborghini.repository.XeRepository;
import com.lamborghini.repository.YeuCauDieuChuyenRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Service tổng hợp số liệu thống kê theo Quý/Năm cho trang AdminStatisticsPage.
 * Sử dụng khoảng thời gian nửa mở [start, end) để tránh sót hoặc trùng dữ liệu tại ranh giới ngày/quý.
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminStatisticsService {

    private static final DateTimeFormatter QUEUE_DATE_FMT = DateTimeFormatter.ofPattern("dd/MM, HH:mm");
    private static final List<VaiTro> ADMIN_ROLES = List.of(
            VaiTro.ADMIN,
            VaiTro.SUPER_ADMIN,
            VaiTro.ADMIN_QUAN_LY_SHOWROOM,
            VaiTro.ADMIN_QUAN_LY_SAN_PHAM
    );

    private final LichHenRepository lichHenRepo;
    private final YeuCauDieuChuyenRepository dieuChuyenRepo;
    private final CauHinhRepository cauHinhRepo;
    private final ChiTietCauHinhRepository chiTietCauHinhRepo;
    private final TaiKhoanRepository taiKhoanRepo;
    private final ShowroomRepository showroomRepo;
    private final NhanVienRepository nhanVienRepo;
    private final XeRepository xeRepo;
    private final DongXeRepository dongXeRepo;
    private final TuyChonCauHinhRepository tuyChonRepo;
    private final PhuTungCoBanRepository phuTungRepo;
    private final ObjectMapper objectMapper;

    private record QuarterRange(int quarter, int year, LocalDateTime start, LocalDateTime end) {}

    /**
     * Chuẩn hóa tham số quý (1..4) và năm; fallback về quý/năm hiện tại nếu tham số không hợp lệ hoặc null.
     */
    private QuarterRange resolveQuarter(Integer quarterParam, Integer yearParam) {
        LocalDate now = LocalDate.now();
        int year = (yearParam != null && yearParam >= 2000 && yearParam <= 2100) ? yearParam : now.getYear();
        int currentQuarter = (now.getMonthValue() - 1) / 3 + 1;
        int quarter = (quarterParam != null && quarterParam >= 1 && quarterParam <= 4) ? quarterParam : currentQuarter;
        return buildQuarterRange(quarter, year);
    }

    private QuarterRange buildQuarterRange(int quarter, int year) {
        int startMonth = (quarter - 1) * 3 + 1;
        LocalDateTime start = LocalDateTime.of(year, startMonth, 1, 0, 0, 0);
        LocalDateTime end = start.plusMonths(3);
        return new QuarterRange(quarter, year, start, end);
    }

    /**
     * Trả về danh sách mã showroom được giao nếu là ADMIN_QUAN_LY_SHOWROOM;
     * trả về null nếu là SUPER_ADMIN/ADMIN (xem toàn hệ thống).
     */
    private List<Integer> resolveShowroomScope(Integer maTK, String role) {
        if (VaiTro.ADMIN_QUAN_LY_SHOWROOM.name().equals(role)) {
            return showroomRepo.findManagedShowroomIdsByAdminMaTK(maTK);
        }
        return null;
    }

    private long countCustomers(List<Integer> showroomIds) {
        if (showroomIds == null) return taiKhoanRepo.countByVaiTro(VaiTro.CUSTOMER);
        if (showroomIds.isEmpty()) return 0L;
        return lichHenRepo.countDistinctCustomersByShowroomIds(showroomIds);
    }

    private long countNewCustomers(LocalDateTime start, LocalDateTime end, List<Integer> showroomIds) {
        if (showroomIds == null) {
            return taiKhoanRepo.countByVaiTroAndNgayTaoGreaterThanEqualAndNgayTaoLessThan(
                    VaiTro.CUSTOMER, start, end);
        }
        if (showroomIds.isEmpty()) return 0L;
        return lichHenRepo.countDistinctCustomersInRangeByShowroomIds(start, end, showroomIds);
    }

    private long countAppointmentsInRange(LocalDateTime start, LocalDateTime end, List<Integer> showroomIds) {
        if (showroomIds == null) {
            return lichHenRepo.countByNgayTaoGreaterThanEqualAndNgayTaoLessThan(start, end);
        }
        if (showroomIds.isEmpty()) return 0L;
        return lichHenRepo.countByNgayTaoGreaterThanEqualAndNgayTaoLessThanAndShowroom_MaShowroomIn(
                start, end, showroomIds);
    }

    private long countAppointmentsByStatus(TrangThaiLichHen status, List<Integer> showroomIds) {
        if (showroomIds == null) return lichHenRepo.countByTrangThaiLichHen(status);
        if (showroomIds.isEmpty()) return 0L;
        return lichHenRepo.countByTrangThaiLichHenAndShowroom_MaShowroomIn(status, showroomIds);
    }

    private long countUpcomingConfirmed(LocalDateTime now, List<Integer> showroomIds) {
        if (showroomIds == null) {
            return lichHenRepo.countByTrangThaiLichHenAndThoiGianHenGreaterThanEqual(
                    TrangThaiLichHen.DA_XAC_NHAN, now);
        }
        if (showroomIds.isEmpty()) return 0L;
        return lichHenRepo.countByTrangThaiLichHenAndThoiGianHenGreaterThanEqualAndShowroom_MaShowroomIn(
                TrangThaiLichHen.DA_XAC_NHAN, now, showroomIds);
    }

    private long countActiveShowrooms(List<Integer> showroomIds) {
        if (showroomIds == null) return showroomRepo.countByTrangThai(TrangThaiShowroom.HOAT_DONG);
        if (showroomIds.isEmpty()) return 0L;
        return showroomRepo.countByTrangThaiAndMaShowroomIn(TrangThaiShowroom.HOAT_DONG, showroomIds);
    }

    private long countDealers(List<Integer> showroomIds) {
        if (showroomIds == null) return nhanVienRepo.count();
        if (showroomIds.isEmpty()) return 0L;
        return nhanVienRepo.countByShowroom_MaShowroomIn(showroomIds);
    }

    private long countPendingTransfers(List<Integer> showroomIds) {
        if (showroomIds == null) return dieuChuyenRepo.countByTrangThai(TrangThaiYeuCauDieuChuyen.CHO_XU_LY);
        if (showroomIds.isEmpty()) return 0L;
        return dieuChuyenRepo.countByTrangThaiAndLichHen_Showroom_MaShowroomIn(
                TrangThaiYeuCauDieuChuyen.CHO_XU_LY, showroomIds);
    }

    /**
     * Tổng hợp 4 trạng thái lịch hẹn theo yêu cầu nghiệp vụ (bỏ trạng thái HOAN_THANH).
     */
    private AppointmentStatusSummary buildStatusSummary(
            LocalDateTime start, LocalDateTime end, List<Integer> showroomIds) {
        Map<TrangThaiLichHen, Long> map = new HashMap<>();
        if (showroomIds == null || !showroomIds.isEmpty()) {
            List<Object[]> rows = (showroomIds == null)
                    ? lichHenRepo.countStatusesInRange(start, end)
                    : lichHenRepo.countStatusesInRangeByShowrooms(start, end, showroomIds);
            for (Object[] row : rows) {
                map.put((TrangThaiLichHen) row[0], ((Number) row[1]).longValue());
            }
        }
        long cho = map.getOrDefault(TrangThaiLichHen.CHO_XAC_NHAN, 0L);
        long xacNhan = map.getOrDefault(TrangThaiLichHen.DA_XAC_NHAN, 0L);
        long tuChoi = map.getOrDefault(TrangThaiLichHen.TU_CHOI, 0L);
        long huy = map.getOrDefault(TrangThaiLichHen.HUY, 0L);
        long total = cho + xacNhan + tuChoi + huy;
        return new AppointmentStatusSummary(total, cho, xacNhan, tuChoi, huy);
    }

    /**
     * Lấy dữ liệu Tab Tổng quan. Với ADMIN_QUAN_LY_SHOWROOM, các trường cấu hình và danh mục xe trả về null.
     */
    public OverviewStatisticsResponse getOverview(Integer quarterParam, Integer yearParam, Integer maTK, String role) {
        QuarterRange qr = resolveQuarter(quarterParam, yearParam);
        List<Integer> showroomIds = resolveShowroomScope(maTK, role);
        boolean isScoped = showroomIds != null;

        long totalCustomers = countCustomers(showroomIds);
        long newCustomers = countNewCustomers(qr.start(), qr.end(), showroomIds);
        long totalAppointmentsInQuarter = countAppointmentsInRange(qr.start(), qr.end(), showroomIds);
        long pendingAppointments = countAppointmentsByStatus(TrangThaiLichHen.CHO_XAC_NHAN, showroomIds);
        long upcomingConfirmed = countUpcomingConfirmed(LocalDateTime.now(), showroomIds);
        long activeShowrooms = countActiveShowrooms(showroomIds);
        long totalDealers = countDealers(showroomIds);
        long pendingTransfers = countPendingTransfers(showroomIds);

        Long totalConfigs = null;
        Long newConfigs = null;
        Long activeCars = null;
        Long activeSeries = null;
        Long totalCars = null;
        if (!isScoped) {
            totalConfigs = cauHinhRepo.count();
            newConfigs = cauHinhRepo.countByNgayTaoGreaterThanEqualAndNgayTaoLessThan(qr.start(), qr.end());
            activeCars = xeRepo.countByTrangThai(TrangThaiXe.HIEN_THI);
            activeSeries = dongXeRepo.countByTrangThai(TrangThaiDongXe.HIEN_THI);
            totalCars = xeRepo.count();
        }

        // Biểu đồ xu hướng luôn tính đủ 4 quý của năm đang chọn
        List<QuarterTrendItem> trend = new ArrayList<>(4);
        for (int q = 1; q <= 4; q++) {
            QuarterRange r = buildQuarterRange(q, qr.year());
            long appts = countAppointmentsInRange(r.start(), r.end(), showroomIds);
            long configs = isScoped ? 0L
                    : cauHinhRepo.countByNgayTaoGreaterThanEqualAndNgayTaoLessThan(r.start(), r.end());
            trend.add(new QuarterTrendItem(q, "Quý " + q, appts, configs));
        }

        AppointmentStatusSummary statusSummary = buildStatusSummary(qr.start(), qr.end(), showroomIds);

        return new OverviewStatisticsResponse(
                qr.quarter(),
                qr.year(),
                isScoped,
                totalCustomers,
                newCustomers,
                totalAppointmentsInQuarter,
                pendingAppointments,
                upcomingConfirmed,
                totalConfigs,
                newConfigs,
                activeCars,
                activeSeries,
                totalCars,
                activeShowrooms,
                totalDealers,
                pendingTransfers,
                trend,
                statusSummary
        );
    }

    /**
     * Lấy dữ liệu Tab Lịch hẹn & điều chuyển.
     */
    public AppointmentStatisticsResponse getAppointments(
            Integer quarterParam, Integer yearParam, Integer maTK, String role) {
        QuarterRange qr = resolveQuarter(quarterParam, yearParam);
        List<Integer> showroomIds = resolveShowroomScope(maTK, role);

        long pendingAppointments = countAppointmentsByStatus(TrangThaiLichHen.CHO_XAC_NHAN, showroomIds);
        long pendingTransfers = countPendingTransfers(showroomIds);
        List<PendingQueueItem> queue = buildPendingQueue(showroomIds, 5);

        Map<TrangThaiYeuCauDieuChuyen, Long> trMap = new HashMap<>();
        if (showroomIds == null || !showroomIds.isEmpty()) {
            List<Object[]> rows = (showroomIds == null)
                    ? dieuChuyenRepo.countStatusesInRange(qr.start(), qr.end())
                    : dieuChuyenRepo.countStatusesInRangeByShowrooms(qr.start(), qr.end(), showroomIds);
            for (Object[] row : rows) {
                trMap.put((TrangThaiYeuCauDieuChuyen) row[0], ((Number) row[1]).longValue());
            }
        }
        TransferSummary transferSummary = new TransferSummary(
                trMap.getOrDefault(TrangThaiYeuCauDieuChuyen.CHO_XU_LY, 0L),
                trMap.getOrDefault(TrangThaiYeuCauDieuChuyen.DA_DIEU_CHUYEN, 0L),
                trMap.getOrDefault(TrangThaiYeuCauDieuChuyen.TU_CHOI, 0L)
        );

        AppointmentStatusSummary statusSummary = buildStatusSummary(qr.start(), qr.end(), showroomIds);

        List<ShowroomStatItem> byShowroom = (showroomIds != null && showroomIds.isEmpty())
                ? List.of()
                : ((showroomIds == null)
                        ? lichHenRepo.countByShowroomInRange(qr.start(), qr.end())
                        : lichHenRepo.countByShowroomInRangeFiltered(qr.start(), qr.end(), showroomIds))
                        .stream()
                        .map(r -> new ShowroomStatItem(
                                ((Number) r[0]).intValue(),
                                (String) r[1],
                                ((Number) r[2]).longValue()))
                        .toList();

        List<DealerStatItem> allDealerStats = (showroomIds != null && showroomIds.isEmpty())
                ? List.of()
                : ((showroomIds == null)
                        ? lichHenRepo.countConfirmedByDealerInRange(
                                TrangThaiLichHen.DA_XAC_NHAN, qr.start(), qr.end())
                        : lichHenRepo.countConfirmedByDealerInRangeFiltered(
                                TrangThaiLichHen.DA_XAC_NHAN, qr.start(), qr.end(), showroomIds))
                        .stream()
                        .map(r -> new DealerStatItem(
                                ((Number) r[0]).intValue(),
                                (String) r[1],
                                (String) r[2],
                                ((Number) r[3]).longValue()))
                        .toList();

        List<DealerStatItem> topDealers = allDealerStats.stream().limit(4).toList();
        long topCount = topDealers.stream().mapToLong(DealerStatItem::count).sum();
        long otherCount = Math.max(0L, statusSummary.daXacNhan() - topCount);
        long totalDealers = countDealers(showroomIds);

        return new AppointmentStatisticsResponse(
                qr.quarter(),
                qr.year(),
                pendingAppointments,
                pendingTransfers,
                queue,
                transferSummary,
                statusSummary,
                byShowroom,
                topDealers,
                totalDealers,
                statusSummary.daXacNhan(),
                otherCount
        );
    }

    /**
     * Xây dựng hàng đợi tối đa `limit` mục cần xử lý (ưu tiên lịch hẹn chưa phân công, sau đó đến yêu cầu điều chuyển).
     */
    private List<PendingQueueItem> buildPendingQueue(List<Integer> showroomIds, int limit) {
        if (showroomIds != null && showroomIds.isEmpty()) return List.of();
        List<PendingQueueItem> items = new ArrayList<>();

        List<Object[]> apptRows = (showroomIds == null)
                ? lichHenRepo.findPendingUnassigned(TrangThaiLichHen.CHO_XAC_NHAN, PageRequest.of(0, limit))
                : lichHenRepo.findPendingUnassignedByShowrooms(
                        TrangThaiLichHen.CHO_XAC_NHAN, showroomIds, PageRequest.of(0, limit));

        for (Object[] r : apptRows) {
            Integer id = ((Number) r[0]).intValue();
            String code = String.format("LH-%04d", id);
            String customerName = r[1] != null ? (String) r[1] : "Khách vãng lai";
            String carName = (String) r[2];
            LocalDateTime time = (LocalDateTime) r[3];
            String showroomName = (String) r[4];
            String timeStr = time != null ? time.format(QUEUE_DATE_FMT) : "Chưa rõ";
            items.add(new PendingQueueItem(
                    id,
                    code,
                    code + " · " + customerName,
                    carName + " · " + timeStr + " · " + showroomName,
                    "APPOINTMENT"
            ));
        }

        if (items.size() < limit) {
            int remaining = limit - items.size();
            List<Object[]> trRows = (showroomIds == null)
                    ? dieuChuyenRepo.findPendingTransfers(
                            TrangThaiYeuCauDieuChuyen.CHO_XU_LY, PageRequest.of(0, remaining))
                    : dieuChuyenRepo.findPendingTransfersByShowrooms(
                            TrangThaiYeuCauDieuChuyen.CHO_XU_LY, showroomIds, PageRequest.of(0, remaining));

            for (Object[] r : trRows) {
                Integer transferId = ((Number) r[0]).intValue();
                Integer apptId = ((Number) r[1]).intValue();
                String showroomName = (String) r[2];
                String dealerName = r[3] != null ? (String) r[3] : "Chưa rõ";
                String code = String.format("DC-%04d", transferId);
                items.add(new PendingQueueItem(
                        apptId,
                        code,
                        code + " · Điều chuyển " + String.format("LH-%04d", apptId),
                        showroomName + " · Dealer: " + dealerName,
                        "TRANSFER"
                ));
            }
        }
        return items;
    }

    /**
     * Lấy dữ liệu Tab Cấu hình xe (chỉ dành cho SUPER_ADMIN/ADMIN).
     */
    public ConfigurationStatisticsResponse getConfigurations(Integer quarterParam, Integer yearParam) {
        QuarterRange qr = resolveQuarter(quarterParam, yearParam);
        long totalConfigs = cauHinhRepo.countByNgayTaoGreaterThanEqualAndNgayTaoLessThan(qr.start(), qr.end());

        List<TopModelConfigItem> topModels = chiTietCauHinhRepo
                .findTopModelsInRange(qr.start(), qr.end(), PageRequest.of(0, 5))
                .stream()
                .map(r -> new TopModelConfigItem(
                        ((Number) r[0]).intValue(),
                        (String) r[1],
                        ((Number) r[2]).longValue(),
                        ((Number) r[3]).longValue()))
                .toList();

        List<PopularOptionItem> popularOptions = computePopularOptions(qr.start(), qr.end(), totalConfigs);

        Long sumVal = cauHinhRepo.sumTongGiaInRange(qr.start(), qr.end());
        long totalValue = sumVal != null ? sumVal : 0L;
        long averageValue = totalConfigs > 0 ? totalValue / totalConfigs : 0L;
        long sharedCount = cauHinhRepo.countSharedInRange(qr.start(), qr.end());
        long attachedCount = lichHenRepo.countDistinctAttachedCauHinhInRange(qr.start(), qr.end());

        double sharedPct = totalConfigs > 0 ? round1(sharedCount * 100.0 / totalConfigs) : 0.0;
        double attachedPct = totalConfigs > 0 ? round1(attachedCount * 100.0 / totalConfigs) : 0.0;

        return new ConfigurationStatisticsResponse(
                qr.quarter(),
                qr.year(),
                totalConfigs,
                topModels,
                popularOptions,
                averageValue,
                totalValue,
                sharedCount,
                sharedPct,
                attachedCount,
                attachedPct
        );
    }

    /**
     * Parse mảng JSON `ma_tuy_chon` của từng ChiTietCauHinh trong quý, đếm tần suất và chọn tùy chọn phổ biến nhất mỗi nhóm.
     */
    private List<PopularOptionItem> computePopularOptions(LocalDateTime start, LocalDateTime end, long totalConfigs) {
        if (totalConfigs == 0) return List.of();
        List<String> jsonList = chiTietCauHinhRepo.findOptionJsonInRange(start, end);
        Map<Integer, Long> optionFreq = new HashMap<>();

        for (String json : jsonList) {
            if (json == null || json.isBlank()) continue;
            try {
                List<Integer> ids = objectMapper.readValue(
                        json,
                        objectMapper.getTypeFactory().constructCollectionType(List.class, Integer.class)
                );
                for (Integer id : ids) {
                    if (id != null) {
                        optionFreq.merge(id, 1L, Long::sum);
                    }
                }
            } catch (Exception ignored) {
                // Bỏ qua bản ghi có JSON ma_tuy_chon không hợp lệ
            }
        }

        if (optionFreq.isEmpty()) return List.of();
        List<TuyChonCauHinh> options = tuyChonRepo.findAllById(optionFreq.keySet());

        Map<String, TuyChonCauHinh> bestByGroup = new LinkedHashMap<>();
        for (TuyChonCauHinh opt : options) {
            String group = (opt.getTenNhomTuyChon() != null && !opt.getTenNhomTuyChon().isBlank())
                    ? opt.getTenNhomTuyChon()
                    : ("Nhóm " + opt.getNhomTuyChon());
            long count = optionFreq.getOrDefault(opt.getMaTuyChon(), 0L);
            TuyChonCauHinh currentBest = bestByGroup.get(group);
            if (currentBest == null || count > optionFreq.getOrDefault(currentBest.getMaTuyChon(), 0L)) {
                bestByGroup.put(group, opt);
            }
        }

        return bestByGroup.entrySet().stream()
                .map(entry -> {
                    TuyChonCauHinh opt = entry.getValue();
                    long count = optionFreq.getOrDefault(opt.getMaTuyChon(), 0L);
                    return new PopularOptionItem(
                            entry.getKey().toUpperCase(),
                            opt.getTenTuyChon(),
                            count,
                            round1(count * 100.0 / totalConfigs)
                    );
                })
                .sorted(Comparator.comparingLong(PopularOptionItem::count).reversed())
                .limit(4)
                .toList();
    }

    /**
     * Lấy dữ liệu Tab Danh mục & kho (số liệu hiện tại của xe, dòng xe, tùy chọn, phụ tùng, showroom).
     */
    public CatalogStatisticsResponse getCatalog() {
        long totalCars = xeRepo.count();
        long activeCars = xeRepo.countByTrangThai(TrangThaiXe.HIEN_THI);
        long draftCars = xeRepo.countByTrangThai(TrangThaiXe.BAN_NHAP);
        long activeSeries = dongXeRepo.countByTrangThai(TrangThaiDongXe.HIEN_THI);
        List<SeriesCarCountItem> carsBySeries = dongXeRepo.countCarsBySeries().stream()
                .map(r -> new SeriesCarCountItem((String) r[0], ((Number) r[1]).longValue()))
                .toList();
        long availableOptions = tuyChonRepo.countByTrangThai(TrangThaiTuyChonCauHinh.HIEN_THI);
        long hiddenOptions = tuyChonRepo.countByTrangThai(TrangThaiTuyChonCauHinh.AN);
        long availableParts = phuTungRepo.count();
        long activeShowrooms = showroomRepo.countByTrangThai(TrangThaiShowroom.HOAT_DONG);
        long totalDealers = nhanVienRepo.count();

        return new CatalogStatisticsResponse(
                totalCars,
                activeCars,
                draftCars,
                activeSeries,
                carsBySeries,
                availableOptions,
                hiddenOptions,
                availableParts,
                activeShowrooms,
                totalDealers
        );
    }

    /**
     * Lấy dữ liệu Tab Tài khoản & nội dung (phân bố vai trò, trạng thái khóa/hoạt động và khách hàng mới trong quý).
     */
    public AccountStatisticsResponse getAccounts(Integer quarterParam, Integer yearParam) {
        QuarterRange qr = resolveQuarter(quarterParam, yearParam);
        long totalAccounts = taiKhoanRepo.count();
        long customerCount = taiKhoanRepo.countByVaiTro(VaiTro.CUSTOMER);
        long dealerCount = taiKhoanRepo.countByVaiTro(VaiTro.DEALER);
        long adminCount = taiKhoanRepo.countByVaiTroIn(ADMIN_ROLES);
        long activeAccounts = taiKhoanRepo.countByTrangThai(TrangThaiTaiKhoan.HOAT_DONG);
        long lockedAccounts = taiKhoanRepo.countByTrangThai(TrangThaiTaiKhoan.BI_KHOA);
        long newCustomersInQuarter = taiKhoanRepo.countByVaiTroAndNgayTaoGreaterThanEqualAndNgayTaoLessThan(
                VaiTro.CUSTOMER, qr.start(), qr.end());

        return new AccountStatisticsResponse(
                qr.quarter(),
                qr.year(),
                totalAccounts,
                customerCount,
                dealerCount,
                adminCount,
                activeAccounts,
                lockedAccounts,
                customerCount,
                newCustomersInQuarter
        );
    }

    private double round1(double value) {
        return Math.round(value * 10.0) / 10.0;
    }
}
