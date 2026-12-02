package com.lamborghini.controller;

import com.lamborghini.config.SecurityConfig;
import com.lamborghini.dto.admin.tuychon.response.XoaTuyChonResponse;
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
import com.lamborghini.exception.ConflictException;

import static com.lamborghini.controller.TaiKhoanGiaLap.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// UC026 xem chi tiết xe, UC028 xóa xe, UC029 tùy chọn cấu hình (s0nwchef)
@WebMvcTest(AdminController.class)
@Import(SecurityConfig.class)
@TestPropertySource(properties = "app.cors.allowed-origins=http://localhost:5173")
class AdminControllerXeTuyChonTest {

    private static final int MA_TK_ADMIN = 33;
    private static final String BODY_TUY_CHON = """
            {"nhomTuyChon":1,"tenTuyChon":"Blu Eleos","thuocTinhPhu":"Metallic #0033A0",
             "hinhAnh":"https://img/blu-eleos.jpg","giaCongThem":150000000,"danhSachMaXe":[1,2]}
            """;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AdminService adminService;
    @MockitoBean
    private ModelService modelService;
    @MockitoBean
    private JwtDecoder jwtDecoder;

    // ---------------- UC026, UC028 ----------------

    @Test
    void getChiTietXe_superAdmin_tra200() throws Exception {
        mockMvc.perform(get("/api/admin/cars/1").with(superAdmin(MA_TK_ADMIN)))
                .andExpect(status().isOk());

        verify(adminService).getChiTietXe(1);
    }

    @Test
    void getChiTietXe_adminShowroom_tra403() throws Exception {
        // /api/admin/cars/** chỉ dành cho SUPER_ADMIN
        mockMvc.perform(get("/api/admin/cars/1").with(adminShowroom(34)))
                .andExpect(status().isForbidden());

        verifyNoInteractions(adminService);
    }

    @Test
    void xoaXe_thanhCong_traMessage() throws Exception {
        mockMvc.perform(delete("/api/admin/cars/1").with(superAdmin(MA_TK_ADMIN)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Xóa xe thành công"));

        verify(adminService).xoaXe(1);
    }

    @Test
    void xoaXe_xeDangDuocDung_tra409() throws Exception {
        String thongDiep = "Không thể xóa xe \"Revuelto\" vì đang có 1 yêu cầu/lịch hẹn và 0 bản cấu hình sử dụng xe này";
        doThrow(new ConflictException(thongDiep)).when(adminService).xoaXe(1);

        mockMvc.perform(delete("/api/admin/cars/1").with(superAdmin(MA_TK_ADMIN)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(thongDiep));
    }

    // ---------------- UC029 ----------------

    @Test
    void getDanhSachTuyChon_locTheoNhom_tra200() throws Exception {
        mockMvc.perform(get("/api/admin/options").param("nhom", "1").with(superAdmin(MA_TK_ADMIN)))
                .andExpect(status().isOk());

        verify(adminService).getDanhSachTuyChon(1);
    }

    @Test
    void themTuyChon_trungTen_tra409() throws Exception {
        when(adminService.themTuyChon(any()))
                .thenThrow(new ConflictException("Tùy chọn đã tồn tại"));

        mockMvc.perform(post("/api/admin/options").with(superAdmin(MA_TK_ADMIN))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY_TUY_CHON))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Tùy chọn đã tồn tại"));
    }

    @Test
    void themTuyChon_dealerGoi_tra403() throws Exception {
        mockMvc.perform(post("/api/admin/options").with(dealer(22))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY_TUY_CHON))
                .andExpect(status().isForbidden());

        verifyNoInteractions(adminService);
    }

    @Test
    void xoaTuyChon_dangDung_traDaXoaFalse() throws Exception {
        when(adminService.xoaTuyChon(3)).thenReturn(new XoaTuyChonResponse(false,
                "Tùy chọn đã nằm trong 2 bản cấu hình nên được chuyển sang trạng thái ẩn thay vì xóa."));

        mockMvc.perform(delete("/api/admin/options/3").with(superAdmin(MA_TK_ADMIN)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.daXoa").value(false));
    }
}
