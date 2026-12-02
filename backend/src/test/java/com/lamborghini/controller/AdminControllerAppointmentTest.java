package com.lamborghini.controller;

import com.lamborghini.config.SecurityConfig;
import com.lamborghini.dto.admin.lichhen.request.DieuChuyenRequest;
import com.lamborghini.dto.admin.lichhen.request.PhanCongRequest;
import com.lamborghini.dto.admin.lichhen.response.DealerPhuTrachResponse;
import com.lamborghini.service.AdminService;
import com.lamborghini.service.ModelService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Disabled;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import com.lamborghini.exception.BadRequestException;

import java.util.List;

import static com.lamborghini.controller.TaiKhoanGiaLap.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// UC036 chi tiết yêu cầu, UC037 phân / điều chuyển yêu cầu (s0nwchef)
@WebMvcTest(AdminController.class)
@Import(SecurityConfig.class)
@TestPropertySource(properties = "app.cors.allowed-origins=http://localhost:5173")
class AdminControllerAppointmentTest {

    private static final int MA_TK_ADMIN = 33;
    private static final String BODY_DIEU_CHUYEN = "{\"maNvMoi\":3,\"lyDo\":\"Cân đối lịch tư vấn\"}";

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AdminService adminService;
    @MockitoBean
    private ModelService modelService;
    @MockitoBean
    private JwtDecoder jwtDecoder;

    // ---------------- UC036 ----------------

    @Test
    void getChiTietYeuCau_superAdmin_tra200VaTruyenMaTK() throws Exception {
        mockMvc.perform(get("/api/admin/appointments/20").with(superAdmin(MA_TK_ADMIN)))
                .andExpect(status().isOk());

        verify(adminService).getChiTietYeuCau(20, MA_TK_ADMIN);
    }

    @Test
    void getChiTietYeuCau_dealerGoi_tra403() throws Exception {
        mockMvc.perform(get("/api/admin/appointments/20").with(dealer(22)))
                .andExpect(status().isForbidden());

        verifyNoInteractions(adminService);
    }

    // ---------------- UC037: điều chuyển ----------------

    @Test
    void dieuChuyen_superAdmin_tra200VaChuyenDungDuLieu() throws Exception {
        mockMvc.perform(put("/api/admin/appointments/20/transfer").with(superAdmin(MA_TK_ADMIN))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY_DIEU_CHUYEN))
                .andExpect(status().isOk());

        verify(adminService).dieuChuyen(20, new DieuChuyenRequest(3, "Cân đối lịch tư vấn"), MA_TK_ADMIN);
    }

    @Test
    void dieuChuyen_khachHangGoi_tra403() throws Exception {
        mockMvc.perform(put("/api/admin/appointments/20/transfer").with(khach(35))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY_DIEU_CHUYEN))
                .andExpect(status().isForbidden());

        verifyNoInteractions(adminService);
    }

    @Test
    void dieuChuyen_khongCoToken_tra401() throws Exception {
        mockMvc.perform(put("/api/admin/appointments/20/transfer")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY_DIEU_CHUYEN))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(adminService);
    }

    @Test
    void dieuChuyen_serviceBao400_traDungMessage() throws Exception {
        when(adminService.dieuChuyen(eq(20), any(), eq(MA_TK_ADMIN)))
                .thenThrow(new BadRequestException("Yêu cầu đang do Dealer này xử lý"));

        mockMvc.perform(put("/api/admin/appointments/20/transfer").with(superAdmin(MA_TK_ADMIN))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY_DIEU_CHUYEN))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Yêu cầu đang do Dealer này xử lý"));
    }

    // ---------------- UC037: phân công ----------------

    @Test
    void phanCong_superAdmin_tra200VaChuyenMaNv() throws Exception {
        mockMvc.perform(put("/api/admin/appointments/28/assign").with(superAdmin(MA_TK_ADMIN))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"maNv\":7}"))
                .andExpect(status().isOk());

        verify(adminService).phanCong(28, new PhanCongRequest(7));
    }

    @Test
    void getDealerCuaLichHen_superAdmin_traDanhSachJson() throws Exception {
        when(adminService.getDealerCuaLichHen(28)).thenReturn(List.of(
                new DealerPhuTrachResponse(7, 22, "Dealer Test", "dealer.test@lamborghini.com", "0900000022")));

        mockMvc.perform(get("/api/admin/appointments/28/dealers").with(superAdmin(MA_TK_ADMIN)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].maNV").value(7))
                .andExpect(jsonPath("$[0].hoTen").value("Dealer Test"));
    }

    // ---------------- Giai đoạn 4: hành vi đúng cần có, code hiện tại chưa làm ----------------
    // DieuChuyenRequest / PhanCongRequest đã có @NotNull, @NotBlank, @Size nhưng controller chưa gắn @Valid,
    // nên body rỗng vẫn lọt vào service. Khi gắn @Valid thì GlobalExceptionHandler trả 400 trước khi gọi service.

    @Test
    @Disabled("Chờ sửa code: gắn @Valid vào AdminController.dieuChuyenYeuCau (hiện trả 200)")
    void dieuChuyen_bodyRong_tra400VaKhongGoiService() throws Exception {
        mockMvc.perform(put("/api/admin/appointments/20/transfer").with(superAdmin(MA_TK_ADMIN))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(adminService);
    }

    @Test
    @Disabled("Chờ sửa code: gắn @Valid vào AdminController.phanCongYeuCau (hiện trả 200)")
    void phanCong_bodyRong_tra400VaKhongGoiService() throws Exception {
        mockMvc.perform(put("/api/admin/appointments/28/assign").with(superAdmin(MA_TK_ADMIN))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Vui lòng chọn Dealer phụ trách"));

        verifyNoInteractions(adminService);
    }
}
