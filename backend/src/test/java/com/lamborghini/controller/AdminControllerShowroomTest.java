package com.lamborghini.controller;

import com.lamborghini.config.SecurityConfig;
import com.lamborghini.dto.admin.showroom.response.ShowroomDetailResponse;
import com.lamborghini.exception.ForbiddenException;
import com.lamborghini.service.AdminService;
import com.lamborghini.service.ModelService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static com.lamborghini.controller.TaiKhoanGiaLap.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// UC039: Cập nhật showroom
@WebMvcTest(AdminController.class)
@Import(SecurityConfig.class)
@TestPropertySource(properties = "app.cors.allowed-origins=http://localhost:5173")
class AdminControllerShowroomTest {

    private static final String BODY_HOP_LE = """
            {"tenShowroom":"Lamborghini Hà Nội","diaChi":"2 Ngô Quyền, Hoàn Kiếm","khuVuc":"Miền Bắc",
             "soDienThoai":"02438258888","gioMoCua":"08:00","gioDongCua":"18:00","trangThai":"HOAT_DONG"}
            """;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AdminService adminService;
    @MockitoBean
    private ModelService modelService;
    @MockitoBean
    private JwtDecoder jwtDecoder;

    @Test
    void capNhatShowroom_superAdmin_tra200() throws Exception {
        ShowroomDetailResponse res = new ShowroomDetailResponse(
                "SR-001", "Lamborghini Hà Nội", "2 Ngô Quyền, Hoàn Kiếm", "Miền Bắc",
                "02438258888", "08:00", "18:00", "HOAT_DONG", 3, 12
        );
        when(adminService.capNhatShowroom(eq(1), any(), eq(33))).thenReturn(res);

        mockMvc.perform(put("/api/admin/showrooms/1").with(superAdmin(33))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY_HOP_LE))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.maShowroom").value("SR-001"))
                .andExpect(jsonPath("$.tenShowroom").value("Lamborghini Hà Nội"))
                .andExpect(jsonPath("$.trangThai").value("HOAT_DONG"));

        verify(adminService).capNhatShowroom(eq(1), any(), eq(33));
    }

    @Test
    void capNhatShowroom_adminShowroomKhongCoQuyen_tra403() throws Exception {
        when(adminService.capNhatShowroom(eq(2), any(), eq(34)))
                .thenThrow(new ForbiddenException("Bạn không có quyền cập nhật showroom này"));

        mockMvc.perform(put("/api/admin/showrooms/2").with(adminShowroom(34))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY_HOP_LE))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value("Bạn không có quyền cập nhật showroom này"));
    }

    @Test
    void capNhatShowroom_duLieuKhongHopLe_tra400() throws Exception {
        mockMvc.perform(put("/api/admin/showrooms/1").with(superAdmin(33))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"tenShowroom":"Lamborghini Hà Nội","diaChi":"HN","khuVuc":"Miền Bắc",
                                 "soDienThoai":"02438258888","gioMoCua":"25:99","gioDongCua":"18:00","trangThai":"HOAT_DONG"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Giờ mở cửa phải theo định dạng HH:mm"));

        verifyNoInteractions(adminService);
    }

    @Test
    void capNhatShowroom_dealerHoacChuaDangNhap_tra403Va401() throws Exception {
        mockMvc.perform(put("/api/admin/showrooms/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY_HOP_LE))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(put("/api/admin/showrooms/1").with(dealer(22))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY_HOP_LE))
                .andExpect(status().isForbidden());

        verifyNoInteractions(adminService);
    }
}
