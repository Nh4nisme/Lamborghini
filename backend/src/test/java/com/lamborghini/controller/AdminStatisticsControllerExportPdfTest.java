package com.lamborghini.controller;

import com.lamborghini.config.SecurityConfig;
import com.lamborghini.service.AdminStatisticsPdfService;
import com.lamborghini.service.AdminStatisticsService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static com.lamborghini.controller.TaiKhoanGiaLap.adminShowroom;
import static com.lamborghini.controller.TaiKhoanGiaLap.dangNhap;
import static com.lamborghini.controller.TaiKhoanGiaLap.dealer;
import static com.lamborghini.controller.TaiKhoanGiaLap.khach;
import static com.lamborghini.controller.TaiKhoanGiaLap.superAdmin;
import static org.hamcrest.Matchers.containsString;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AdminStatisticsController.class)
@Import(SecurityConfig.class)
@TestPropertySource(properties = "app.cors.allowed-origins=http://localhost:5173")
class AdminStatisticsControllerExportPdfTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AdminStatisticsService statisticsService;

    @MockitoBean
    private AdminStatisticsPdfService pdfService;

    @MockitoBean
    private JwtDecoder jwtDecoder;

    @Test
    void exportPdf_superAdmin_returnsPdfAttachment() throws Exception {
        byte[] dummyPdf = "%PDF-1.4\n...".getBytes();
        when(pdfService.generateStatisticsReport(2, 2026, "overview", 1, "SUPER_ADMIN"))
                .thenReturn(dummyPdf);

        mockMvc.perform(get("/api/admin/statistics/export-pdf")
                        .param("quarter", "2")
                        .param("year", "2026")
                        .param("tab", "overview")
                        .with(superAdmin(1)))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_PDF))
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION,
                        containsString("attachment; filename=\"bao-cao-thong-ke-Q2-2026.pdf\"")))
                .andExpect(content().bytes(dummyPdf));

        verify(pdfService).generateStatisticsReport(2, 2026, "overview", 1, "SUPER_ADMIN");
    }

    @Test
    void exportPdf_adminShowroom_allowed() throws Exception {
        byte[] dummyPdf = "%PDF-1.4\n...".getBytes();
        when(pdfService.generateStatisticsReport(3, 2025, null, 7, "ADMIN_QUAN_LY_SHOWROOM"))
                .thenReturn(dummyPdf);

        mockMvc.perform(get("/api/admin/statistics/export-pdf")
                        .param("quarter", "3")
                        .param("year", "2025")
                        .with(adminShowroom(7)))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_PDF));

        verify(pdfService).generateStatisticsReport(3, 2025, null, 7, "ADMIN_QUAN_LY_SHOWROOM");
    }

    @Test
    void exportPdf_customerOrDealer_returns403() throws Exception {
        mockMvc.perform(get("/api/admin/statistics/export-pdf").with(khach(10)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/statistics/export-pdf").with(dealer(11)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/statistics/export-pdf").with(dangNhap(12, "ADMIN_QUAN_LY_SAN_PHAM")))
                .andExpect(status().isForbidden());

        verifyNoInteractions(pdfService);
    }

    @Test
    void exportPdf_unauthenticated_returns401() throws Exception {
        mockMvc.perform(get("/api/admin/statistics/export-pdf"))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(pdfService);
    }
}
