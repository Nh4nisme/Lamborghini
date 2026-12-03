package com.lamborghini.controller;

import com.lamborghini.config.SecurityConfig;
import com.lamborghini.dto.admin.danhMucXe.response.XeResponse;
import com.lamborghini.enums.TrangThaiXe;
import com.lamborghini.exception.NotFoundException;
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

import java.math.BigInteger;

import static com.lamborghini.controller.TaiKhoanGiaLap.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// UC027: Cập nhật thông tin xe
@WebMvcTest(AdminController.class)
@Import(SecurityConfig.class)
@TestPropertySource(properties = "app.cors.allowed-origins=http://localhost:5173")
class AdminControllerXeCapNhatTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AdminService adminService;
    @MockitoBean
    private ModelService modelService;
    @MockitoBean
    private JwtDecoder jwtDecoder;

    @Test
    void capNhatXeMotPhan_superAdmin_tra200() throws Exception {
        XeResponse res = new XeResponse(
                1, "Revuelto SV", BigInteger.valueOf(42_000_000_000L),
                "V12 6.5L", 1015, 350, "https://img/revuelto-sv.jpg",
                "Mô tả mới", TrangThaiXe.HIEN_THI, 1, "Revuelto", 25, 9500, 6498
        );
        when(modelService.capNhatXeMotPhan(eq(1), any())).thenReturn(res);

        mockMvc.perform(patch("/api/admin/cars/1").with(superAdmin(33))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"tenPhienBan":"Revuelto SV","giaKhoiDiem":42000000000,"hinhAnh":"https://img/revuelto-sv.jpg"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tenPhienBan").value("Revuelto SV"))
                .andExpect(jsonPath("$.giaKhoiDiem").value(42000000000L))
                .andExpect(jsonPath("$.hinhAnh").value("https://img/revuelto-sv.jpg"));

        verify(modelService).capNhatXeMotPhan(eq(1), any());
    }

    @Test
    void capNhatXeMotPhan_giaAm_tra400VaKhongGoiService() throws Exception {
        mockMvc.perform(patch("/api/admin/cars/1").with(superAdmin(33))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"giaKhoiDiem\":-100}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Giá khởi điểm phải lớn hơn hoặc bằng 0"));

        verifyNoInteractions(modelService);
    }

    @Test
    void capNhatXeMotPhan_xeKhongTonTai_tra404() throws Exception {
        when(modelService.capNhatXeMotPhan(eq(999), any()))
                .thenThrow(new NotFoundException("maXe", "Không tìm thấy xe trùng khớp"));

        mockMvc.perform(patch("/api/admin/cars/999").with(superAdmin(33))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tenPhienBan\":\"Test\"}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Không tìm thấy xe trùng khớp"));
    }

    @Test
    void capNhatXeMotPhan_khongDuQuyenHoacChuaDangNhap_tra403Va401() throws Exception {
        mockMvc.perform(patch("/api/admin/cars/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tenPhienBan\":\"Test\"}"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(patch("/api/admin/cars/1").with(adminShowroom(34))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tenPhienBan\":\"Test\"}"))
                .andExpect(status().isForbidden());

        verifyNoInteractions(modelService);
    }
}
