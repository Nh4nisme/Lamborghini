package com.lamborghini.controller;

import com.lamborghini.dto.admin.statistics.AccountStatisticsResponse;
import com.lamborghini.dto.admin.statistics.AppointmentStatisticsResponse;
import com.lamborghini.dto.admin.statistics.CatalogStatisticsResponse;
import com.lamborghini.dto.admin.statistics.ConfigurationStatisticsResponse;
import com.lamborghini.dto.admin.statistics.OverviewStatisticsResponse;
import com.lamborghini.service.AdminStatisticsPdfService;
import com.lamborghini.service.AdminStatisticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

/**
 * Controller cung cấp các API thống kê theo Quý/Năm cho trang AdminStatisticsPage.
 * Phân quyền:
 * - SUPER_ADMIN / ADMIN: xem toàn bộ 5 tab với dữ liệu toàn hệ thống.
 * - ADMIN_QUAN_LY_SHOWROOM: chỉ xem 2 tab (Tổng quan, Lịch hẹn & điều chuyển) trong phạm vi showroom quản lý.
 */
@RestController
@RequestMapping("/api/admin/statistics")
@RequiredArgsConstructor
public class AdminStatisticsController {

    private final AdminStatisticsService statisticsService;
    private final AdminStatisticsPdfService pdfService;

    /**
     * Tab 1: Tổng quan hoạt động (KPI, biểu đồ xu hướng 4 quý trong năm, trạng thái lịch hẹn).
     * Nếu không truyền quarter/year thì mặc định lấy quý và năm hiện tại.
     */
    @GetMapping("/overview")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'ADMIN_QUAN_LY_SHOWROOM')")
    public OverviewStatisticsResponse getOverview(
            @RequestParam(required = false) Integer quarter,
            @RequestParam(required = false) Integer year,
            @AuthenticationPrincipal Jwt jwt
    ) {
        Integer maTK = Integer.valueOf(jwt.getSubject());
        String role = jwt.getClaimAsString("role");
        return statisticsService.getOverview(quarter, year, maTK, role);
    }

    /**
     * Tab 2: Lịch hẹn & điều chuyển (hàng đợi chờ xử lý, thống kê theo showroom và hiệu suất Dealer).
     */
    @GetMapping("/appointments")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'ADMIN_QUAN_LY_SHOWROOM')")
    public AppointmentStatisticsResponse getAppointments(
            @RequestParam(required = false) Integer quarter,
            @RequestParam(required = false) Integer year,
            @AuthenticationPrincipal Jwt jwt
    ) {
        Integer maTK = Integer.valueOf(jwt.getSubject());
        String role = jwt.getClaimAsString("role");
        return statisticsService.getAppointments(quarter, year, maTK, role);
    }

    /**
     * Tab 3: Thống kê cấu hình xe (Top 5 mẫu xe, tùy chọn phổ biến, tổng/trung bình giá trị cấu hình).
     */
    @GetMapping("/configurations")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    public ConfigurationStatisticsResponse getConfigurations(
            @RequestParam(required = false) Integer quarter,
            @RequestParam(required = false) Integer year
    ) {
        return statisticsService.getConfigurations(quarter, year);
    }

    /**
     * Tab 4: Thống kê danh mục xe, tùy chọn, phụ tùng và showroom/dealer (dữ liệu hiện trạng, không lọc theo quý).
     */
    @GetMapping("/catalog")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    public CatalogStatisticsResponse getCatalog() {
        return statisticsService.getCatalog();
    }

    /**
     * Tab 5: Thống kê tài khoản theo vai trò, trạng thái hoạt động và khách hàng mới trong quý.
     */
    @GetMapping("/accounts")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    public AccountStatisticsResponse getAccounts(
            @RequestParam(required = false) Integer quarter,
            @RequestParam(required = false) Integer year
    ) {
        return statisticsService.getAccounts(quarter, year);
    }

    /**
     * Xuất báo cáo thống kê PDF (bao gồm KPIs và các bảng số liệu chi tiết theo phân quyền Admin).
     */
    @GetMapping(value = "/export-pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'ADMIN_QUAN_LY_SHOWROOM')")
    public ResponseEntity<byte[]> exportPdf(
            @RequestParam(required = false) Integer quarter,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) String tab,
            @AuthenticationPrincipal Jwt jwt
    ) {
        Integer maTK = Integer.valueOf(jwt.getSubject());
        String role = jwt.getClaimAsString("role");
        byte[] pdfBytes = pdfService.generateStatisticsReport(quarter, year, tab, maTK, role);

        LocalDate now = LocalDate.now();
        int resolvedYear = (year != null && year >= 2000 && year <= 2100) ? year : now.getYear();
        int resolvedQuarter = (quarter != null && quarter >= 1 && quarter <= 4)
                ? quarter
                : (now.getMonthValue() - 1) / 3 + 1;
        String filename = String.format("bao-cao-thong-ke-Q%d-%d.pdf", resolvedQuarter, resolvedYear);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDisposition(ContentDisposition.attachment().filename(filename).build());

        return ResponseEntity.ok()
                .headers(headers)
                .body(pdfBytes);
    }
}
