package com.lamborghini.controller;

import com.lamborghini.config.SecurityConfig;
import com.lamborghini.dto.admin.lichhen.response.AdminAppointmentListResponse;
import com.lamborghini.service.AdminService;
import com.lamborghini.service.ModelService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.List;

import static com.lamborghini.controller.TaiKhoanGiaLap.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// UC035: Xem danh sách toàn bộ yêu cầu / lịch hẹn
@WebMvcTest(AdminController.class)
@Import(SecurityConfig.class)
@TestPropertySource(properties = "app.cors.allowed-origins=http://localhost:5173")
class AdminControllerAppointmentListTest {

    private static final int MA_TK_ADMIN = 33;
    private static final int MA_TK_SHOWROOM_ADMIN = 34;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AdminService adminService;
    @MockitoBean
    private ModelService modelService;
    @MockitoBean
    private JwtDecoder jwtDecoder;

    private static AdminAppointmentListResponse lichHenMau() {
        return new AdminAppointmentListResponse(
                20, "LH-0020", "LAI_THU", "CHO_XU_LY",
                LocalDateTime.of(2026, 3, 1, 9, 0),
                LocalDateTime.of(2026, 3, 10, 14, 0),
                "Nguyễn Minh Anh", "khach@example.com",
                "Revuelto", "Lamborghini Hà Nội", "Chưa phân công", "Trải nghiệm"
        );
    }

    @Test
    void getAllAppointments_superAdmin_tra200VaPhanTrang() throws Exception {
        when(adminService.getAllAppointments(0, 10)).thenReturn(
                new PageImpl<>(List.of(lichHenMau()), PageRequest.of(0, 10), 1)
        );

        mockMvc.perform(get("/api/admin/appointments")
                        .param("page", "0")
                        .param("size", "10")
                        .with(superAdmin(MA_TK_ADMIN)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].maYeuCau").value("LH-0020"))
                .andExpect(jsonPath("$.content[0].tenShowroom").value("Lamborghini Hà Nội"))
                .andExpect(jsonPath("$.totalElements").value(1));

        verify(adminService).getAllAppointments(0, 10);
    }

    @Test
    void getAllAppointments_khachHoacDealer_tra403() throws Exception {
        mockMvc.perform(get("/api/admin/appointments").with(dealer(22)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/appointments").with(khach(35)))
                .andExpect(status().isForbidden());

        verifyNoInteractions(adminService);
    }

    @Test
    void getAllAppointments_chuaDangNhap_tra401() throws Exception {
        mockMvc.perform(get("/api/admin/appointments"))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(adminService);
    }

    @Test
    void getAllAppointmentsForShowroomAdmin_adminShowroom_tra200() throws Exception {
        when(adminService.getAllAppointmentsForShowroomAdmin(0, 10, MA_TK_SHOWROOM_ADMIN))
                .thenReturn(new PageImpl<>(List.of(lichHenMau()), PageRequest.of(0, 10), 1));

        mockMvc.perform(get("/api/admin/appointments/qlshowroom").with(adminShowroom(MA_TK_SHOWROOM_ADMIN)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].maLichHen").value(20));

        verify(adminService).getAllAppointmentsForShowroomAdmin(0, 10, MA_TK_SHOWROOM_ADMIN);
    }

    @Test
    void getAllAppointmentsForShowroomAdmin_superAdmin_tra403() throws Exception {
        mockMvc.perform(get("/api/admin/appointments/qlshowroom").with(superAdmin(MA_TK_ADMIN)))
                .andExpect(status().isForbidden());

        verifyNoInteractions(adminService);
    }
}
