package com.lamborghini.service;

import com.lamborghini.dto.admin.statistics.AccountStatisticsResponse;
import com.lamborghini.dto.admin.statistics.AppointmentStatisticsResponse;
import com.lamborghini.dto.admin.statistics.AppointmentStatisticsResponse.DealerStatItem;
import com.lamborghini.dto.admin.statistics.AppointmentStatisticsResponse.PendingQueueItem;
import com.lamborghini.dto.admin.statistics.AppointmentStatisticsResponse.ShowroomStatItem;
import com.lamborghini.dto.admin.statistics.AppointmentStatusSummary;
import com.lamborghini.dto.admin.statistics.CatalogStatisticsResponse;
import com.lamborghini.dto.admin.statistics.CatalogStatisticsResponse.SeriesCarCountItem;
import com.lamborghini.dto.admin.statistics.ConfigurationStatisticsResponse;
import com.lamborghini.dto.admin.statistics.ConfigurationStatisticsResponse.PopularOptionItem;
import com.lamborghini.dto.admin.statistics.ConfigurationStatisticsResponse.TopModelConfigItem;
import com.lamborghini.dto.admin.statistics.OverviewStatisticsResponse;
import com.lamborghini.dto.admin.statistics.OverviewStatisticsResponse.QuarterTrendItem;
import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.BaseFont;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfPageEventHelper;
import com.lowagie.text.pdf.PdfWriter;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.text.NumberFormat;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Service tạo báo cáo thống kê PDF cho trang AdminStatisticsPage.
 * Nhúng font Arial UTF-8 (IDENTITY_H) từ resources/fonts để hiển thị tiếng Việt đầy đủ, không lỗi dấu.
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminStatisticsPdfService {

    private static final DateTimeFormatter EXPORT_TIME_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");
    private static final Locale VI_LOCALE = Locale.forLanguageTag("vi-VN");

    private static final Color COLOR_DARK = new Color(24, 24, 27);
    private static final Color COLOR_GOLD = new Color(184, 134, 11);
    private static final Color COLOR_GOLD_LIGHT = new Color(253, 248, 235);
    private static final Color COLOR_HEADER_BG = new Color(31, 41, 55);
    private static final Color COLOR_ALT_ROW = new Color(249, 250, 251);
    private static final Color COLOR_BORDER = new Color(209, 213, 219);
    private static final Color COLOR_TEXT = new Color(17, 24, 39);
    private static final Color COLOR_MUTED = new Color(107, 114, 128);

    private static final Map<String, String> TAB_LABELS = Map.of(
            "overview", "Tổng quan hoạt động",
            "appointments", "Lịch hẹn & điều chuyển",
            "configurations", "Cấu hình xe",
            "catalog", "Danh mục & kho",
            "accounts", "Tài khoản & nội dung"
    );

    private final AdminStatisticsService statisticsService;

    /**
     * Tổng hợp dữ liệu thống kê theo bộ lọc (quarter, year) và phân quyền hiện tại, sau đó kết xuất ra mảng byte PDF.
     */
    public byte[] generateStatisticsReport(Integer quarter, Integer year, String tab, Integer maTK, String role) {
        OverviewStatisticsResponse overview = statisticsService.getOverview(quarter, year, maTK, role);
        AppointmentStatisticsResponse appointments = statisticsService.getAppointments(quarter, year, maTK, role);

        ConfigurationStatisticsResponse configurations = null;
        CatalogStatisticsResponse catalog = null;
        AccountStatisticsResponse accounts = null;
        if (!overview.showroomScoped()) {
            configurations = statisticsService.getConfigurations(quarter, year);
            catalog = statisticsService.getCatalog();
            accounts = statisticsService.getAccounts(quarter, year);
        }

        return renderPdf(overview, appointments, configurations, catalog, accounts, tab);
    }

    private byte[] renderPdf(
            OverviewStatisticsResponse overview,
            AppointmentStatisticsResponse appointments,
            ConfigurationStatisticsResponse configurations,
            CatalogStatisticsResponse catalog,
            AccountStatisticsResponse accounts,
            String tab
    ) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            BaseFont bfRegular = loadFont("fonts/arial.ttf");
            BaseFont bfBold = loadFont("fonts/arialbd.ttf");

            Font brandFont = new Font(bfBold, 9, Font.NORMAL, COLOR_GOLD);
            Font titleFont = new Font(bfBold, 18, Font.NORMAL, COLOR_DARK);
            Font sectionFont = new Font(bfBold, 12, Font.NORMAL, COLOR_DARK);
            Font subSectionFont = new Font(bfBold, 10, Font.NORMAL, COLOR_HEADER_BG);
            Font bodyFont = new Font(bfRegular, 9.5f, Font.NORMAL, COLOR_TEXT);
            Font bodyBoldFont = new Font(bfBold, 9.5f, Font.NORMAL, COLOR_TEXT);
            Font mutedFont = new Font(bfRegular, 8.5f, Font.NORMAL, COLOR_MUTED);
            Font tableHeaderFont = new Font(bfBold, 9, Font.NORMAL, Color.WHITE);
            Font kpiLabelFont = new Font(bfBold, 8, Font.NORMAL, COLOR_GOLD);
            Font kpiValueFont = new Font(bfBold, 16, Font.NORMAL, COLOR_DARK);
            Font footerFont = new Font(bfRegular, 8, Font.NORMAL, COLOR_MUTED);

            Document document = new Document(PageSize.A4, 36, 36, 36, 42);
            PdfWriter writer = PdfWriter.getInstance(document, out);
            writer.setPageEvent(new FooterPageEvent(footerFont, overview.quarter(), overview.year()));
            document.open();

            // 1. Tiêu đề báo cáo, thời gian xuất và bộ lọc đang áp dụng
            addHeaderAndMetadata(document, overview, tab, brandFont, titleFont, bodyFont, bodyBoldFont, mutedFont);

            // 2. Phần tổng quan KPIs
            addSectionHeading(document, "1. TỔNG QUAN KPIs", sectionFont);
            addKpiGrid(document, overview, kpiLabelFont, kpiValueFont, bodyFont, mutedFont);

            // 3. Bảng số liệu thống kê chi tiết
            addSectionHeading(document, "2. XU HƯỚNG & TRẠNG THÁI LỊCH HẸN", sectionFont);
            addTrendTable(document, overview, subSectionFont, tableHeaderFont, bodyFont, bodyBoldFont);
            addStatusSummaryTable(document, overview.statusSummary(), overview.quarter(), overview.year(),
                    subSectionFont, tableHeaderFont, bodyFont, bodyBoldFont);

            addSectionHeading(document, "3. CHI TIẾT LỊCH HẸN & ĐIỀU CHUYỂN", sectionFont);
            addAppointmentsDetailTables(document, appointments, subSectionFont, tableHeaderFont, bodyFont, bodyBoldFont, mutedFont);

            if (!overview.showroomScoped() && configurations != null && catalog != null && accounts != null) {
                addSectionHeading(document, "4. THỐNG KÊ CẤU HÌNH XE", sectionFont);
                addConfigurationsTables(document, configurations, subSectionFont, tableHeaderFont, bodyFont, bodyBoldFont);

                addSectionHeading(document, "5. DANH MỤC XE & KHO", sectionFont);
                addCatalogTables(document, catalog, subSectionFont, tableHeaderFont, bodyFont, bodyBoldFont);

                addSectionHeading(document, "6. TÀI KHOẢN & KHÁCH HÀNG", sectionFont);
                addAccountsTable(document, accounts, tableHeaderFont, bodyFont, bodyBoldFont);
            }

            document.close();
            return out.toByteArray();
        } catch (IOException | DocumentException e) {
            throw new IllegalStateException("Không thể khởi tạo file báo cáo PDF: " + e.getMessage(), e);
        }
    }

    private BaseFont loadFont(String classpathLocation) throws IOException, DocumentException {
        ClassPathResource resource = new ClassPathResource(classpathLocation);
        try (InputStream is = resource.getInputStream()) {
            byte[] fontBytes = is.readAllBytes();
            return BaseFont.createFont(classpathLocation, BaseFont.IDENTITY_H, BaseFont.EMBEDDED, true, fontBytes, null);
        }
    }

    private void addHeaderAndMetadata(
            Document document,
            OverviewStatisticsResponse overview,
            String tab,
            Font brandFont,
            Font titleFont,
            Font bodyFont,
            Font bodyBoldFont,
            Font mutedFont
    ) throws DocumentException {
        Paragraph brand = new Paragraph("LAMBORGHINI VIETNAM · HỆ THỐNG QUẢN TRỊ", brandFont);
        brand.setSpacingAfter(4);
        document.add(brand);

        Paragraph title = new Paragraph("BÁO CÁO THỐNG KÊ HOẠT ĐỘNG", titleFont);
        title.setSpacingAfter(10);
        document.add(title);

        PdfPTable metaTable = new PdfPTable(2);
        metaTable.setWidthPercentage(100);
        metaTable.setWidths(new float[]{1f, 1f});
        metaTable.setSpacingAfter(14);

        String scopeText = overview.showroomScoped() ? "Showroom được phân công" : "Toàn hệ thống";
        String exportTime = LocalDateTime.now().format(EXPORT_TIME_FMT);
        String tabLabel = (tab != null && TAB_LABELS.containsKey(tab)) ? TAB_LABELS.get(tab) : "Tất cả mục thống kê";

        addMetaCell(metaTable, "Kỳ báo cáo (Bộ lọc):", "Quý " + overview.quarter() + " / Năm " + overview.year(), bodyBoldFont, bodyFont);
        addMetaCell(metaTable, "Thời gian xuất báo cáo:", exportTime, bodyBoldFont, bodyFont);
        addMetaCell(metaTable, "Phạm vi dữ liệu:", scopeText, bodyBoldFont, bodyFont);
        addMetaCell(metaTable, "Chế độ xem hiện tại:", tabLabel, bodyBoldFont, mutedFont);

        document.add(metaTable);
    }

    private void addMetaCell(PdfPTable table, String label, String value, Font labelFont, Font valueFont) {
        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(COLOR_GOLD_LIGHT);
        cell.setBorderColor(COLOR_BORDER);
        cell.setPadding(7);
        Paragraph p = new Paragraph();
        p.add(new Phrase(label + " ", labelFont));
        p.add(new Phrase(value, valueFont));
        cell.addElement(p);
        table.addCell(cell);
    }

    private void addSectionHeading(Document document, String text, Font sectionFont) throws DocumentException {
        Paragraph p = new Paragraph(text, sectionFont);
        p.setSpacingBefore(12);
        p.setSpacingAfter(6);
        p.setKeepTogether(true);
        document.add(p);
    }

    private void addSubHeading(Document document, String text, Font subFont) throws DocumentException {
        Paragraph p = new Paragraph(text, subFont);
        p.setSpacingBefore(8);
        p.setSpacingAfter(4);
        p.setKeepTogether(true);
        document.add(p);
    }

    private void addKpiGrid(
            Document document,
            OverviewStatisticsResponse overview,
            Font kpiLabelFont,
            Font kpiValueFont,
            Font bodyFont,
            Font mutedFont
    ) throws DocumentException {
        int cols = overview.showroomScoped() ? 3 : 2;
        PdfPTable grid = new PdfPTable(cols);
        grid.setWidthPercentage(100);
        grid.setSpacingAfter(10);

        addKpiCell(grid, "KHÁCH HÀNG", fmtNum(overview.totalCustomers()),
                "+" + fmtNum(overview.newCustomersInQuarter()) + " khách hàng mới trong Quý " + overview.quarter(),
                kpiLabelFont, kpiValueFont, bodyFont, mutedFont);

        addKpiCell(grid, "LỊCH HẸN QUÝ " + overview.quarter(), fmtNum(overview.totalAppointmentsInQuarter()),
                fmtNum(overview.pendingAppointmentsCount()) + " chờ phân công · " + fmtNum(overview.upcomingConfirmedCount()) + " sắp diễn ra",
                kpiLabelFont, kpiValueFont, bodyFont, mutedFont);

        if (!overview.showroomScoped()) {
            addKpiCell(grid, "CẤU HÌNH XE", fmtNum(overview.totalConfigurations()),
                    fmtNum(overview.newConfigurationsInQuarter()) + " cấu hình mới trong Quý " + overview.quarter(),
                    kpiLabelFont, kpiValueFont, bodyFont, mutedFont);

            addKpiCell(grid, "DANH MỤC XE",
                    fmtNum(overview.activeCars()) + " / " + fmtNum(overview.activeSeries()) + " mẫu/dòng",
                    fmtNum(overview.totalCars()) + " mẫu xe trong danh mục",
                    kpiLabelFont, kpiValueFont, bodyFont, mutedFont);
        }

        addKpiCell(grid, "SHOWROOM & DEALER", fmtNum(overview.activeShowrooms()) + " showroom",
                fmtNum(overview.totalDealers()) + " nhân viên / Dealer",
                kpiLabelFont, kpiValueFont, bodyFont, mutedFont);

        if (!overview.showroomScoped()) {
            addKpiCell(grid, "HÀNG ĐỢI CẦN XỬ LÝ",
                    fmtNum(overview.pendingAppointmentsCount() + overview.pendingTransfersCount()) + " mục",
                    fmtNum(overview.pendingAppointmentsCount()) + " lịch hẹn · " + fmtNum(overview.pendingTransfersCount()) + " điều chuyển",
                    kpiLabelFont, kpiValueFont, bodyFont, mutedFont);
        }

        document.add(grid);
    }

    private void addKpiCell(
            PdfPTable grid,
            String label,
            String value,
            String note,
            Font labelFont,
            Font valueFont,
            Font bodyFont,
            Font mutedFont
    ) {
        PdfPCell cell = new PdfPCell();
        cell.setBorderColor(COLOR_BORDER);
        cell.setPadding(9);
        cell.setBackgroundColor(Color.WHITE);

        Paragraph pLabel = new Paragraph(label, labelFont);
        pLabel.setSpacingAfter(3);
        cell.addElement(pLabel);

        Paragraph pVal = new Paragraph(value, valueFont);
        pVal.setSpacingAfter(3);
        cell.addElement(pVal);

        Paragraph pNote = new Paragraph(note, mutedFont);
        cell.addElement(pNote);

        grid.addCell(cell);
    }

    private void addTrendTable(
            Document document,
            OverviewStatisticsResponse overview,
            Font subFont,
            Font headerFont,
            Font bodyFont,
            Font boldFont
    ) throws DocumentException {
        addSubHeading(document, "Xu hướng tương tác 4 Quý năm " + overview.year(), subFont);

        boolean scoped = overview.showroomScoped();
        PdfPTable table = new PdfPTable(scoped ? 2 : 3);
        table.setWidthPercentage(100);
        table.setWidths(scoped ? new float[]{1.5f, 1.5f} : new float[]{1.5f, 1.2f, 1.2f});
        table.setHeaderRows(1);
        table.setSpacingAfter(8);

        addHeaderCell(table, "Quý", headerFont, Element.ALIGN_LEFT);
        addHeaderCell(table, "Số lượng lịch hẹn", headerFont, Element.ALIGN_RIGHT);
        if (!scoped) {
            addHeaderCell(table, "Số lượng cấu hình xe", headerFont, Element.ALIGN_RIGHT);
        }

        List<QuarterTrendItem> trend = overview.quarterlyTrend();
        for (int i = 0; i < trend.size(); i++) {
            QuarterTrendItem item = trend.get(i);
            Color bg = (i % 2 == 1) ? COLOR_ALT_ROW : Color.WHITE;
            boolean isCurrent = item.quarter() == overview.quarter();
            Font rowFont = isCurrent ? boldFont : bodyFont;

            addDataCell(table, item.label() + (isCurrent ? " (Đang chọn)" : ""), rowFont, bg, Element.ALIGN_LEFT);
            addDataCell(table, fmtNum(item.appointments()), rowFont, bg, Element.ALIGN_RIGHT);
            if (!scoped) {
                addDataCell(table, fmtNum(item.configurations()), rowFont, bg, Element.ALIGN_RIGHT);
            }
        }
        document.add(table);
    }

    private void addStatusSummaryTable(
            Document document,
            AppointmentStatusSummary summary,
            int quarter,
            int year,
            Font subFont,
            Font headerFont,
            Font bodyFont,
            Font boldFont
    ) throws DocumentException {
        addSubHeading(document, "Phân bố trạng thái lịch hẹn Quý " + quarter + "/" + year, subFont);

        PdfPTable table = new PdfPTable(3);
        table.setWidthPercentage(100);
        table.setWidths(new float[]{2.5f, 1f, 1f});
        table.setHeaderRows(1);
        table.setSpacingAfter(8);

        addHeaderCell(table, "Trạng thái", headerFont, Element.ALIGN_LEFT);
        addHeaderCell(table, "Số lượng", headerFont, Element.ALIGN_RIGHT);
        addHeaderCell(table, "Tỷ lệ (%)", headerFont, Element.ALIGN_RIGHT);

        long total = summary.total();
        addStatusRow(table, "Đang chờ xác nhận", summary.choXacNhan(), total, bodyFont, Color.WHITE);
        addStatusRow(table, "Đã xác nhận", summary.daXacNhan(), total, bodyFont, COLOR_ALT_ROW);
        addStatusRow(table, "Từ chối", summary.tuChoi(), total, bodyFont, Color.WHITE);
        addStatusRow(table, "Đã hủy", summary.huy(), total, bodyFont, COLOR_ALT_ROW);
        addStatusRow(table, "Tổng cộng", total, total, boldFont, COLOR_GOLD_LIGHT);

        document.add(table);
    }

    private void addStatusRow(PdfPTable table, String label, long count, long total, Font font, Color bg) {
        String pct = total > 0 ? String.format(VI_LOCALE, "%.1f%%", count * 100.0 / total) : "0.0%";
        addDataCell(table, label, font, bg, Element.ALIGN_LEFT);
        addDataCell(table, fmtNum(count), font, bg, Element.ALIGN_RIGHT);
        addDataCell(table, pct, font, bg, Element.ALIGN_RIGHT);
    }

    private void addAppointmentsDetailTables(
            Document document,
            AppointmentStatisticsResponse appts,
            Font subFont,
            Font headerFont,
            Font bodyFont,
            Font boldFont,
            Font mutedFont
    ) throws DocumentException {
        Paragraph trNote = new Paragraph(
                String.format("Yêu cầu điều chuyển Quý %d/%d: %s chờ duyệt · %s đã duyệt · %s từ chối",
                        appts.quarter(), appts.year(),
                        fmtNum(appts.transferSummary().pending()),
                        fmtNum(appts.transferSummary().approved()),
                        fmtNum(appts.transferSummary().rejected())),
                bodyFont
        );
        trNote.setSpacingAfter(6);
        document.add(trNote);

        // Bảng theo Showroom
        addSubHeading(document, "Lịch hẹn theo Showroom", subFont);
        if (appts.byShowroom().isEmpty()) {
            document.add(new Paragraph("Chưa có dữ liệu lịch hẹn theo showroom trong quý này.", mutedFont));
        } else {
            PdfPTable srTable = new PdfPTable(3);
            srTable.setWidthPercentage(100);
            srTable.setWidths(new float[]{0.6f, 3.2f, 1.2f});
            srTable.setHeaderRows(1);
            srTable.setSpacingAfter(8);

            addHeaderCell(srTable, "STT", headerFont, Element.ALIGN_CENTER);
            addHeaderCell(srTable, "Tên Showroom", headerFont, Element.ALIGN_LEFT);
            addHeaderCell(srTable, "Số lịch hẹn", headerFont, Element.ALIGN_RIGHT);

            List<ShowroomStatItem> srs = appts.byShowroom();
            for (int i = 0; i < srs.size(); i++) {
                ShowroomStatItem s = srs.get(i);
                Color bg = (i % 2 == 1) ? COLOR_ALT_ROW : Color.WHITE;
                addDataCell(srTable, String.valueOf(i + 1), bodyFont, bg, Element.ALIGN_CENTER);
                addDataCell(srTable, safe(s.tenShowroom()), bodyFont, bg, Element.ALIGN_LEFT);
                addDataCell(srTable, fmtNum(s.count()), boldFont, bg, Element.ALIGN_RIGHT);
            }
            document.add(srTable);
        }

        // Bảng hiệu suất Dealer
        addSubHeading(document, "Hiệu suất phân công Dealer (Top 4)", subFont);
        if (appts.byDealer().isEmpty()) {
            document.add(new Paragraph("Chưa có dữ liệu phân công Dealer trong quý này.", mutedFont));
        } else {
            PdfPTable dlTable = new PdfPTable(4);
            dlTable.setWidthPercentage(100);
            dlTable.setWidths(new float[]{0.6f, 2f, 2f, 1.2f});
            dlTable.setHeaderRows(1);
            dlTable.setSpacingAfter(4);

            addHeaderCell(dlTable, "STT", headerFont, Element.ALIGN_CENTER);
            addHeaderCell(dlTable, "Nhân viên / Dealer", headerFont, Element.ALIGN_LEFT);
            addHeaderCell(dlTable, "Showroom", headerFont, Element.ALIGN_LEFT);
            addHeaderCell(dlTable, "Lịch đã xác nhận", headerFont, Element.ALIGN_RIGHT);

            List<DealerStatItem> dealers = appts.byDealer();
            for (int i = 0; i < dealers.size(); i++) {
                DealerStatItem d = dealers.get(i);
                Color bg = (i % 2 == 1) ? COLOR_ALT_ROW : Color.WHITE;
                addDataCell(dlTable, String.valueOf(i + 1), bodyFont, bg, Element.ALIGN_CENTER);
                addDataCell(dlTable, safe(d.hoTen()), bodyFont, bg, Element.ALIGN_LEFT);
                addDataCell(dlTable, safe(d.tenShowroom()), bodyFont, bg, Element.ALIGN_LEFT);
                addDataCell(dlTable, fmtNum(d.count()), boldFont, bg, Element.ALIGN_RIGHT);
            }
            document.add(dlTable);

            if (appts.otherDealersAppointmentsCount() > 0) {
                Paragraph other = new Paragraph(
                        "Các Dealer còn lại đang phụ trách tổng cộng " + fmtNum(appts.otherDealersAppointmentsCount()) + " lịch hẹn.",
                        mutedFont
                );
                other.setSpacingAfter(6);
                document.add(other);
            }
        }

        // Hàng đợi cần xử lý
        if (!appts.queue().isEmpty()) {
            addSubHeading(document, "Hàng đợi cần xử lý gần nhất", subFont);
            PdfPTable qTable = new PdfPTable(4);
            qTable.setWidthPercentage(100);
            qTable.setWidths(new float[]{0.9f, 1.1f, 2f, 2.5f});
            qTable.setHeaderRows(1);
            qTable.setSpacingAfter(8);

            addHeaderCell(qTable, "Mã", headerFont, Element.ALIGN_LEFT);
            addHeaderCell(qTable, "Loại", headerFont, Element.ALIGN_LEFT);
            addHeaderCell(qTable, "Tiêu đề", headerFont, Element.ALIGN_LEFT);
            addHeaderCell(qTable, "Chi tiết", headerFont, Element.ALIGN_LEFT);

            List<PendingQueueItem> queue = appts.queue();
            for (int i = 0; i < queue.size(); i++) {
                PendingQueueItem q = queue.get(i);
                Color bg = (i % 2 == 1) ? COLOR_ALT_ROW : Color.WHITE;
                String typeLabel = "TRANSFER".equals(q.type()) ? "Điều chuyển" : "Lịch hẹn";
                addDataCell(qTable, safe(q.code()), boldFont, bg, Element.ALIGN_LEFT);
                addDataCell(qTable, typeLabel, bodyFont, bg, Element.ALIGN_LEFT);
                addDataCell(qTable, safe(q.title()), bodyFont, bg, Element.ALIGN_LEFT);
                addDataCell(qTable, safe(q.detail()), bodyFont, bg, Element.ALIGN_LEFT);
            }
            document.add(qTable);
        }
    }

    private void addConfigurationsTables(
            Document document,
            ConfigurationStatisticsResponse cfg,
            Font subFont,
            Font headerFont,
            Font bodyFont,
            Font boldFont
    ) throws DocumentException {
        PdfPTable summaryTable = new PdfPTable(2);
        summaryTable.setWidthPercentage(100);
        summaryTable.setWidths(new float[]{2.5f, 1.5f});
        summaryTable.setHeaderRows(1);
        summaryTable.setSpacingAfter(8);

        addHeaderCell(summaryTable, "Chỉ tiêu cấu hình Quý " + cfg.quarter() + "/" + cfg.year(), headerFont, Element.ALIGN_LEFT);
        addHeaderCell(summaryTable, "Giá trị", headerFont, Element.ALIGN_RIGHT);

        addDataCell(summaryTable, "Tổng số cấu hình tạo mới trong quý", bodyFont, Color.WHITE, Element.ALIGN_LEFT);
        addDataCell(summaryTable, fmtNum(cfg.totalConfigurationsInQuarter()), boldFont, Color.WHITE, Element.ALIGN_RIGHT);

        addDataCell(summaryTable, "Giá trị cấu hình trung bình (ước tính)", bodyFont, COLOR_ALT_ROW, Element.ALIGN_LEFT);
        addDataCell(summaryTable, fmtVnd(cfg.averageValue()), boldFont, COLOR_ALT_ROW, Element.ALIGN_RIGHT);

        addDataCell(summaryTable, "Tổng giá trị cấu hình (ước tính)", bodyFont, Color.WHITE, Element.ALIGN_LEFT);
        addDataCell(summaryTable, fmtVnd(cfg.totalValue()), boldFont, Color.WHITE, Element.ALIGN_RIGHT);

        addDataCell(summaryTable, "Cấu hình có mã chia sẻ", bodyFont, COLOR_ALT_ROW, Element.ALIGN_LEFT);
        addDataCell(summaryTable, fmtNum(cfg.sharedCount()) + " (" + cfg.sharedPercentage() + "%)", boldFont, COLOR_ALT_ROW, Element.ALIGN_RIGHT);

        addDataCell(summaryTable, "Cấu hình đính kèm lịch hẹn", bodyFont, Color.WHITE, Element.ALIGN_LEFT);
        addDataCell(summaryTable, fmtNum(cfg.attachedToAppointmentCount()) + " (" + cfg.attachedPercentage() + "%)", boldFont, Color.WHITE, Element.ALIGN_RIGHT);

        document.add(summaryTable);

        addSubHeading(document, "Top 5 mẫu xe được quan tâm", subFont);
        if (cfg.topModels().isEmpty()) {
            document.add(new Paragraph("Chưa có cấu hình nào trong quý này.", bodyFont));
        } else {
            PdfPTable topTable = new PdfPTable(4);
            topTable.setWidthPercentage(100);
            topTable.setWidths(new float[]{0.6f, 3f, 1.2f, 1.2f});
            topTable.setHeaderRows(1);
            topTable.setSpacingAfter(8);

            addHeaderCell(topTable, "Top", headerFont, Element.ALIGN_CENTER);
            addHeaderCell(topTable, "Mẫu xe", headerFont, Element.ALIGN_LEFT);
            addHeaderCell(topTable, "Số cấu hình", headerFont, Element.ALIGN_RIGHT);
            addHeaderCell(topTable, "Số lịch hẹn", headerFont, Element.ALIGN_RIGHT);

            List<TopModelConfigItem> models = cfg.topModels();
            for (int i = 0; i < models.size(); i++) {
                TopModelConfigItem m = models.get(i);
                Color bg = (i % 2 == 1) ? COLOR_ALT_ROW : Color.WHITE;
                addDataCell(topTable, "0" + (i + 1), bodyFont, bg, Element.ALIGN_CENTER);
                addDataCell(topTable, safe(m.tenPhienBan()), bodyFont, bg, Element.ALIGN_LEFT);
                addDataCell(topTable, fmtNum(m.configCount()), boldFont, bg, Element.ALIGN_RIGHT);
                addDataCell(topTable, fmtNum(m.appointmentCount()), bodyFont, bg, Element.ALIGN_RIGHT);
            }
            document.add(topTable);
        }

        if (!cfg.popularOptions().isEmpty()) {
            addSubHeading(document, "Tùy chọn cấu hình phổ biến", subFont);
            PdfPTable optTable = new PdfPTable(4);
            optTable.setWidthPercentage(100);
            optTable.setWidths(new float[]{1.5f, 2.5f, 1f, 1f});
            optTable.setHeaderRows(1);
            optTable.setSpacingAfter(8);

            addHeaderCell(optTable, "Nhóm tùy chọn", headerFont, Element.ALIGN_LEFT);
            addHeaderCell(optTable, "Tùy chọn dẫn đầu", headerFont, Element.ALIGN_LEFT);
            addHeaderCell(optTable, "Lượt chọn", headerFont, Element.ALIGN_RIGHT);
            addHeaderCell(optTable, "Tỷ lệ (%)", headerFont, Element.ALIGN_RIGHT);

            List<PopularOptionItem> opts = cfg.popularOptions();
            for (int i = 0; i < opts.size(); i++) {
                PopularOptionItem opt = opts.get(i);
                Color bg = (i % 2 == 1) ? COLOR_ALT_ROW : Color.WHITE;
                addDataCell(optTable, safe(opt.groupName()), bodyFont, bg, Element.ALIGN_LEFT);
                addDataCell(optTable, safe(opt.optionName()), bodyFont, bg, Element.ALIGN_LEFT);
                addDataCell(optTable, fmtNum(opt.count()), boldFont, bg, Element.ALIGN_RIGHT);
                addDataCell(optTable, opt.percentage() + "%", bodyFont, bg, Element.ALIGN_RIGHT);
            }
            document.add(optTable);
        }
    }

    private void addCatalogTables(
            Document document,
            CatalogStatisticsResponse catalog,
            Font subFont,
            Font headerFont,
            Font bodyFont,
            Font boldFont
    ) throws DocumentException {
        PdfPTable catTable = new PdfPTable(2);
        catTable.setWidthPercentage(100);
        catTable.setWidths(new float[]{2.5f, 1.5f});
        catTable.setHeaderRows(1);
        catTable.setSpacingAfter(8);

        addHeaderCell(catTable, "Chỉ tiêu danh mục & kho", headerFont, Element.ALIGN_LEFT);
        addHeaderCell(catTable, "Số lượng", headerFont, Element.ALIGN_RIGHT);

        addDataCell(catTable, "Tổng số mẫu xe (Đang hiển thị / Bản nháp)", bodyFont, Color.WHITE, Element.ALIGN_LEFT);
        addDataCell(catTable, fmtNum(catalog.totalCars()) + " (" + fmtNum(catalog.activeCars()) + " / " + fmtNum(catalog.draftCars()) + ")",
                boldFont, Color.WHITE, Element.ALIGN_RIGHT);

        addDataCell(catTable, "Số dòng xe đang kinh doanh", bodyFont, COLOR_ALT_ROW, Element.ALIGN_LEFT);
        addDataCell(catTable, fmtNum(catalog.activeSeries()), boldFont, COLOR_ALT_ROW, Element.ALIGN_RIGHT);

        addDataCell(catTable, "Tùy chọn cấu hình (Khả dụng / Tạm ẩn)", bodyFont, Color.WHITE, Element.ALIGN_LEFT);
        addDataCell(catTable, fmtNum(catalog.availableOptions()) + " / " + fmtNum(catalog.hiddenOptions()),
                boldFont, Color.WHITE, Element.ALIGN_RIGHT);

        addDataCell(catTable, "Phụ tùng cơ bản khả dụng", bodyFont, COLOR_ALT_ROW, Element.ALIGN_LEFT);
        addDataCell(catTable, fmtNum(catalog.availableParts()), boldFont, COLOR_ALT_ROW, Element.ALIGN_RIGHT);

        addDataCell(catTable, "Showroom hoạt động / Nhân viên Dealer", bodyFont, Color.WHITE, Element.ALIGN_LEFT);
        addDataCell(catTable, fmtNum(catalog.activeShowrooms()) + " / " + fmtNum(catalog.totalDealers()),
                boldFont, Color.WHITE, Element.ALIGN_RIGHT);

        document.add(catTable);

        if (!catalog.carsBySeries().isEmpty()) {
            addSubHeading(document, "Phân bố mẫu xe theo dòng", subFont);
            PdfPTable seriesTable = new PdfPTable(3);
            seriesTable.setWidthPercentage(100);
            seriesTable.setWidths(new float[]{0.6f, 3.2f, 1.2f});
            seriesTable.setHeaderRows(1);
            seriesTable.setSpacingAfter(8);

            addHeaderCell(seriesTable, "STT", headerFont, Element.ALIGN_CENTER);
            addHeaderCell(seriesTable, "Dòng xe", headerFont, Element.ALIGN_LEFT);
            addHeaderCell(seriesTable, "Số mẫu xe", headerFont, Element.ALIGN_RIGHT);

            List<SeriesCarCountItem> series = catalog.carsBySeries();
            for (int i = 0; i < series.size(); i++) {
                SeriesCarCountItem s = series.get(i);
                Color bg = (i % 2 == 1) ? COLOR_ALT_ROW : Color.WHITE;
                addDataCell(seriesTable, String.valueOf(i + 1), bodyFont, bg, Element.ALIGN_CENTER);
                addDataCell(seriesTable, safe(s.tenDongXe()), bodyFont, bg, Element.ALIGN_LEFT);
                addDataCell(seriesTable, fmtNum(s.count()), boldFont, bg, Element.ALIGN_RIGHT);
            }
            document.add(seriesTable);
        }
    }

    private void addAccountsTable(
            Document document,
            AccountStatisticsResponse accounts,
            Font headerFont,
            Font bodyFont,
            Font boldFont
    ) throws DocumentException {
        PdfPTable accTable = new PdfPTable(2);
        accTable.setWidthPercentage(100);
        accTable.setWidths(new float[]{2.5f, 1.5f});
        accTable.setHeaderRows(1);
        accTable.setSpacingAfter(8);

        addHeaderCell(accTable, "Chỉ tiêu tài khoản hệ thống", headerFont, Element.ALIGN_LEFT);
        addHeaderCell(accTable, "Số lượng", headerFont, Element.ALIGN_RIGHT);

        addDataCell(accTable, "Tổng số tài khoản toàn hệ thống", bodyFont, Color.WHITE, Element.ALIGN_LEFT);
        addDataCell(accTable, fmtNum(accounts.totalAccounts()), boldFont, Color.WHITE, Element.ALIGN_RIGHT);

        addDataCell(accTable, "Khách hàng (Customer)", bodyFont, COLOR_ALT_ROW, Element.ALIGN_LEFT);
        addDataCell(accTable, fmtNum(accounts.customerCount()), bodyFont, COLOR_ALT_ROW, Element.ALIGN_RIGHT);

        addDataCell(accTable, "Nhân viên tư vấn (Dealer)", bodyFont, Color.WHITE, Element.ALIGN_LEFT);
        addDataCell(accTable, fmtNum(accounts.dealerCount()), bodyFont, Color.WHITE, Element.ALIGN_RIGHT);

        addDataCell(accTable, "Quản trị viên (Admin)", bodyFont, COLOR_ALT_ROW, Element.ALIGN_LEFT);
        addDataCell(accTable, fmtNum(accounts.adminCount()), bodyFont, COLOR_ALT_ROW, Element.ALIGN_RIGHT);

        addDataCell(accTable, "Trạng thái hoạt động / Bị khóa", bodyFont, Color.WHITE, Element.ALIGN_LEFT);
        addDataCell(accTable, fmtNum(accounts.activeAccounts()) + " / " + fmtNum(accounts.lockedAccounts()),
                boldFont, Color.WHITE, Element.ALIGN_RIGHT);

        addDataCell(accTable, "Khách hàng đăng ký mới trong Quý " + accounts.quarter() + "/" + accounts.year(),
                bodyFont, COLOR_ALT_ROW, Element.ALIGN_LEFT);
        addDataCell(accTable, "+" + fmtNum(accounts.newCustomersInQuarter()), boldFont, COLOR_ALT_ROW, Element.ALIGN_RIGHT);

        document.add(accTable);
    }

    private void addHeaderCell(PdfPTable table, String text, Font font, int align) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setBackgroundColor(COLOR_HEADER_BG);
        cell.setBorderColor(COLOR_HEADER_BG);
        cell.setHorizontalAlignment(align);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        cell.setPaddingTop(6);
        cell.setPaddingBottom(6);
        cell.setPaddingLeft(7);
        cell.setPaddingRight(7);
        table.addCell(cell);
    }

    private void addDataCell(PdfPTable table, String text, Font font, Color bg, int align) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setBackgroundColor(bg);
        cell.setBorderColor(COLOR_BORDER);
        cell.setHorizontalAlignment(align);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        cell.setPaddingTop(5);
        cell.setPaddingBottom(5);
        cell.setPaddingLeft(7);
        cell.setPaddingRight(7);
        table.addCell(cell);
    }

    private String fmtNum(Long value) {
        if (value == null) return "0";
        return NumberFormat.getIntegerInstance(VI_LOCALE).format(value);
    }

    private String fmtVnd(long amount) {
        return NumberFormat.getIntegerInstance(VI_LOCALE).format(amount) + " ₫";
    }

    private String safe(String value) {
        return value != null ? value : "";
    }

    /**
     * Đánh số trang ở chân trang cho báo cáo PDF nhiều trang.
     */
    private static class FooterPageEvent extends PdfPageEventHelper {
        private final Font footerFont;
        private final int quarter;
        private final int year;

        FooterPageEvent(Font footerFont, int quarter, int year) {
            this.footerFont = footerFont;
            this.quarter = quarter;
            this.year = year;
        }

        @Override
        public void onEndPage(PdfWriter writer, Document document) {
            PdfPTable footer = new PdfPTable(2);
            try {
                footer.setTotalWidth(document.right() - document.left());
                footer.setWidths(new float[]{1f, 1f});

                PdfPCell left = new PdfPCell(new Phrase(
                        "Lamborghini Vietnam · Báo cáo thống kê Quý " + quarter + "/" + year, footerFont));
                left.setBorder(PdfPCell.TOP);
                left.setBorderColor(COLOR_BORDER);
                left.setPaddingTop(5);
                left.setHorizontalAlignment(Element.ALIGN_LEFT);

                PdfPCell right = new PdfPCell(new Phrase("Trang " + writer.getPageNumber(), footerFont));
                right.setBorder(PdfPCell.TOP);
                right.setBorderColor(COLOR_BORDER);
                right.setPaddingTop(5);
                right.setHorizontalAlignment(Element.ALIGN_RIGHT);

                footer.addCell(left);
                footer.addCell(right);
                footer.writeSelectedRows(0, -1, document.left(), document.bottom() - 8, writer.getDirectContent());
            } catch (DocumentException ignored) {
                // Bỏ qua nếu không thể vẽ footer
            }
        }
    }
}
