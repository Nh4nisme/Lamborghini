package com.lamborghini.service;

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
import com.lamborghini.entity.TaiKhoan;
import com.lamborghini.repository.TaiKhoanRepository;
import com.lowagie.text.pdf.PdfReader;
import com.lowagie.text.pdf.parser.PdfTextExtractor;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoMoreInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminStatisticsPdfServiceTest {

    @Mock
    private AdminStatisticsService statisticsService;

    @Mock
    private TaiKhoanRepository taiKhoanRepository;

    @InjectMocks
    private AdminStatisticsPdfService pdfService;

    @Test
    void generateStatisticsReport_superAdmin_rendersValidPdfWithVietnameseText() throws Exception {
        OverviewStatisticsResponse overview = new OverviewStatisticsResponse(
                2, 2026, false,
                120, 18, 45, 5, 12,
                340L, 42L, 14L, 4L, 18L,
                3, 9, 2,
                List.of(
                        new QuarterTrendItem(1, "Quý 1", 30, 28),
                        new QuarterTrendItem(2, "Quý 2", 45, 42),
                        new QuarterTrendItem(3, "Quý 3", 0, 0),
                        new QuarterTrendItem(4, "Quý 4", 0, 0)
                ),
                new AppointmentStatusSummary(45, 5, 30, 4, 6)
        );
        AppointmentStatisticsResponse appts = new AppointmentStatisticsResponse(
                2, 2026, 5, 2,
                List.of(new PendingQueueItem(10, "LH-0010", "LH-0010 · Nguyễn Văn Ánh", "Revuelto · 12/05, 09:30 · Showroom Quận 1", "APPOINTMENT")),
                new TransferSummary(2, 5, 1),
                new AppointmentStatusSummary(45, 5, 30, 4, 6),
                List.of(new ShowroomStatItem(1, "Showroom TP.HCM Quận 1", 28)),
                List.of(new DealerStatItem(7, "Trần Thị Hương", "Showroom TP.HCM Quận 1", 15)),
                9, 30, 15
        );
        ConfigurationStatisticsResponse configs = new ConfigurationStatisticsResponse(
                2, 2026, 42,
                List.of(new TopModelConfigItem(1, "Lamborghini Revuelto V12", 20, 8)),
                List.of(new PopularOptionItem("MÀU SƠN NGOẠI THẤT", "Vàng Giallo Auge", 18, 42.9)),
                24_500_000_000L, 1_029_000_000_000L, 15, 35.7, 9, 21.4
        );
        CatalogStatisticsResponse catalog = new CatalogStatisticsResponse(
                18, 14, 4, 4,
                List.of(new SeriesCarCountItem("Revuelto", 3)),
                64, 5, 22, 3, 9
        );
        AccountStatisticsResponse accounts = new AccountStatisticsResponse(
                2, 2026, 135, 120, 9, 6, 130, 5, 120, 18
        );

        TaiKhoan exporter = new TaiKhoan();
        exporter.setMaTaiKhoan(1);
        exporter.setHoTen("Nguyễn Quản Trị");

        when(statisticsService.getOverview(2, 2026, 1, "SUPER_ADMIN")).thenReturn(overview);
        when(statisticsService.getAppointments(2, 2026, 1, "SUPER_ADMIN")).thenReturn(appts);
        when(statisticsService.getConfigurations(2, 2026)).thenReturn(configs);
        when(statisticsService.getCatalog()).thenReturn(catalog);
        when(statisticsService.getAccounts(2, 2026)).thenReturn(accounts);
        when(taiKhoanRepository.findById(1)).thenReturn(Optional.of(exporter));

        byte[] pdfBytes = pdfService.generateStatisticsReport(2, 2026, "overview", 1, "SUPER_ADMIN");

        assertTrue(pdfBytes.length > 1000);
        assertEquals("%PDF-", new String(pdfBytes, 0, 5, StandardCharsets.US_ASCII));

        try (PdfReader reader = new PdfReader(pdfBytes)) {
            assertTrue(reader.getNumberOfPages() >= 1);
            StringBuilder allText = new StringBuilder();
            PdfTextExtractor extractor = new PdfTextExtractor(reader);
            for (int p = 1; p <= reader.getNumberOfPages(); p++) {
                allText.append(extractor.getTextFromPage(p)).append("\n");
            }
            String text = allText.toString();
            assertTrue(text.contains("Số hiệu: BC-TK-Q2/2026"));
            assertTrue(text.contains("BÁO CÁO THỐNG KÊ HOẠT ĐỘNG"));
            assertTrue(text.contains("Quý 2 / Năm 2026"));
            assertTrue(text.contains("Nguyễn Quản Trị"));
            assertTrue(text.contains("I. TỔNG QUAN KPIs & CHỈ SỐ HIỆU SUẤT"));
            assertTrue(text.contains("Bảng 1:"));
            assertTrue(text.contains("Bảng 2:"));
            assertTrue(text.contains("NGƯỜI LẬP BÁO CÁO"));
            assertTrue(text.contains("XÁC NHẬN CỦA QUẢN LÝ / BAN GIÁM ĐỐC"));
            assertTrue(text.contains("Nguyễn Văn Ánh"));
            assertTrue(text.contains("Vàng Giallo Auge"));
        }
    }

    @Test
    void generateStatisticsReport_showroomAdmin_skipsSystemWideSections() {
        OverviewStatisticsResponse overview = new OverviewStatisticsResponse(
                1, 2026, true,
                30, 4, 12, 2, 5,
                null, null, null, null, null,
                1, 3, 1,
                List.of(new QuarterTrendItem(1, "Quý 1", 12, 0)),
                new AppointmentStatusSummary(12, 2, 8, 1, 1)
        );
        AppointmentStatisticsResponse appts = new AppointmentStatisticsResponse(
                1, 2026, 2, 1,
                List.of(),
                new TransferSummary(1, 2, 0),
                new AppointmentStatusSummary(12, 2, 8, 1, 1),
                List.of(new ShowroomStatItem(2, "Showroom Hà Nội", 12)),
                List.of(),
                3, 8, 0
        );

        when(statisticsService.getOverview(1, 2026, 9, "ADMIN_QUAN_LY_SHOWROOM")).thenReturn(overview);
        when(statisticsService.getAppointments(1, 2026, 9, "ADMIN_QUAN_LY_SHOWROOM")).thenReturn(appts);
        when(taiKhoanRepository.findById(9)).thenReturn(Optional.empty());

        byte[] pdfBytes = pdfService.generateStatisticsReport(1, 2026, "appointments", 9, "ADMIN_QUAN_LY_SHOWROOM");

        assertTrue(pdfBytes.length > 500);
        assertEquals("%PDF-", new String(pdfBytes, 0, 5, StandardCharsets.US_ASCII));
        verify(statisticsService).getOverview(1, 2026, 9, "ADMIN_QUAN_LY_SHOWROOM");
        verify(statisticsService).getAppointments(1, 2026, 9, "ADMIN_QUAN_LY_SHOWROOM");
        verifyNoMoreInteractions(statisticsService);
    }
}
