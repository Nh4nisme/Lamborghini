package com.lamborghini.controller;

import com.lamborghini.config.SecurityConfig;
import com.lamborghini.dto.admin.statistics.AccountStatisticsResponse;
import com.lamborghini.dto.admin.statistics.CatalogStatisticsResponse;
import com.lamborghini.service.AdminStatisticsPdfService;
import com.lamborghini.service.AdminStatisticsService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static com.lamborghini.controller.TaiKhoanGiaLap.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// EX09: Dashboard thống kê Admin
@WebMvcTest(AdminStatisticsController.class)
@Import(SecurityConfig.class)
@TestPropertySource(properties = "app.cors.allowed-origins=http://localhost:5173")
class AdminStatisticsControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AdminStatisticsService statisticsService;
    @MockitoBean
    private AdminStatisticsPdfService pdfService;
    @MockitoBean
    private JwtDecoder jwtDecoder;

    @Test
    void getOverview_superAdminVaAdminShowroom_tra200() throws Exception {
        mockMvc.perform(get("/api/admin/statistics/overview")
                        .param("quarter", "2")
                        .param("year", "2026")
                        .with(superAdmin(1)))
                .andExpect(status().isOk());
        verify(statisticsService).getOverview(2, 2026, 1, "SUPER_ADMIN");

        mockMvc.perform(get("/api/admin/statistics/overview")
                        .param("quarter", "2")
                        .param("year", "2026")
                        .with(adminShowroom(7)))
                .andExpect(status().isOk());
        verify(statisticsService).getOverview(2, 2026, 7, "ADMIN_QUAN_LY_SHOWROOM");
    }

    @Test
    void getAppointments_superAdminVaAdminShowroom_tra200() throws Exception {
        mockMvc.perform(get("/api/admin/statistics/appointments")
                        .param("quarter", "1")
                        .param("year", "2026")
                        .with(superAdmin(1)))
                .andExpect(status().isOk());
        verify(statisticsService).getAppointments(1, 2026, 1, "SUPER_ADMIN");

        mockMvc.perform(get("/api/admin/statistics/appointments")
                        .param("quarter", "1")
                        .param("year", "2026")
                        .with(adminShowroom(7)))
                .andExpect(status().isOk());
        verify(statisticsService).getAppointments(1, 2026, 7, "ADMIN_QUAN_LY_SHOWROOM");
    }

    @Test
    void getConfigurationsCatalogAccounts_chiSuperAdminVaAdmin_duocTruyCap() throws Exception {
        when(statisticsService.getCatalog()).thenReturn(
                new CatalogStatisticsResponse(10, 8, 2, 3, List.of(), 20, 2, 15, 3, 6)
        );
        when(statisticsService.getAccounts(2, 2026)).thenReturn(
                new AccountStatisticsResponse(2, 2026, 50, 40, 6, 4, 48, 2, 40, 5)
        );

        mockMvc.perform(get("/api/admin/statistics/configurations")
                        .param("quarter", "2").param("year", "2026")
                        .with(superAdmin(1)))
                .andExpect(status().isOk());
        verify(statisticsService).getConfigurations(2, 2026);

        mockMvc.perform(get("/api/admin/statistics/catalog").with(superAdmin(1)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalCars").value(10));

        mockMvc.perform(get("/api/admin/statistics/accounts")
                        .param("quarter", "2").param("year", "2026")
                        .with(superAdmin(1)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.lockedAccounts").value(2));

        // ADMIN_QUAN_LY_SHOWROOM không được xem tab configurations, catalog, accounts
        mockMvc.perform(get("/api/admin/statistics/configurations").with(adminShowroom(7)))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/admin/statistics/catalog").with(adminShowroom(7)))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/admin/statistics/accounts").with(adminShowroom(7)))
                .andExpect(status().isForbidden());
    }

    @Test
    void statistics_khachDealerHoacChuaDangNhap_tra403Va401() throws Exception {
        mockMvc.perform(get("/api/admin/statistics/overview"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/admin/statistics/overview").with(khach(10)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/statistics/appointments").with(dealer(11)))
                .andExpect(status().isForbidden());

        verifyNoInteractions(statisticsService);
    }
}
