package com.lamborghini.controller;

import com.lamborghini.config.SecurityConfig;
import com.lamborghini.dto.profile.request.UpdateProfileRequest;
import com.lamborghini.service.AppointmentService;
import com.lamborghini.service.authentication.TaiKhoanService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import com.lamborghini.exception.ForbiddenException;

import static com.lamborghini.controller.TaiKhoanGiaLap.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// UC013 hồ sơ khách, UC021 hồ sơ Dealer, UC020 Dealer xem hồ sơ khách (s0nwchef)
@WebMvcTest(ProfileController.class)
@Import(SecurityConfig.class)
@TestPropertySource(properties = "app.cors.allowed-origins=http://localhost:5173")
class ProfileControllerTest {

    private static final int MA_TK_KHACH = 35;
    private static final int MA_TK_DEALER = 22;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private TaiKhoanService taiKhoanService;
    @MockitoBean
    private AppointmentService appointmentService;
    @MockitoBean
    private JwtDecoder jwtDecoder;

    // ---------------- UC013 ----------------

    @Test
    void getProfile_khachHang_layDungTaiKhoanTuToken() throws Exception {
        mockMvc.perform(get("/api/profile").with(khach(MA_TK_KHACH)))
                .andExpect(status().isOk());

        verify(taiKhoanService).getTaiKhoanTheoMa(MA_TK_KHACH);
    }

    @Test
    void getProfile_khongCoToken_tra401() throws Exception {
        mockMvc.perform(get("/api/profile"))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(taiKhoanService);
    }

    @Test
    void updateProfile_hopLe_tra200() throws Exception {
        mockMvc.perform(put("/api/profile").with(khach(MA_TK_KHACH))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"hoTen\":\"Nguyễn Sơn\",\"sdt\":\"0911372189\"}"))
                .andExpect(status().isOk());

        verify(taiKhoanService).updateProfileCuaToi(MA_TK_KHACH, new UpdateProfileRequest("Nguyễn Sơn", "0911372189"));
    }

    @Test
    void updateProfile_sdtSaiDinhDang_tra400VaKhongGoiService() throws Exception {
        mockMvc.perform(put("/api/profile").with(khach(MA_TK_KHACH))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"hoTen\":\"Nguyễn Sơn\",\"sdt\":\"abc\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Số điện thoại không hợp lệ"));

        verifyNoInteractions(taiKhoanService);
    }

    @Test
    void updateProfile_hoTenQua100KyTu_tra400() throws Exception {
        String hoTenDai = "a".repeat(101);

        mockMvc.perform(put("/api/profile").with(khach(MA_TK_KHACH))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"hoTen\":\"" + hoTenDai + "\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Họ tên tối đa 100 ký tự"));

        verifyNoInteractions(taiKhoanService);
    }

    // ---------------- UC021 ----------------

    @Test
    void getDealerProfile_dealer_tra200() throws Exception {
        mockMvc.perform(get("/api/dealer/profile").with(dealer(MA_TK_DEALER)))
                .andExpect(status().isOk());

        verify(taiKhoanService).getDealerProfile(MA_TK_DEALER);
    }

    // ---------------- UC020: Dealer xem hồ sơ khách ----------------

    @Test
    void getUserTheoMa_dealerXemKhachNgoaiPhamVi_tra403() throws Exception {
        doThrow(new ForbiddenException("Bạn chỉ xem được hồ sơ khách hàng của mình"))
                .when(appointmentService).kiemTraDealerXemKhach(MA_TK_KHACH, MA_TK_DEALER);

        mockMvc.perform(get("/api/taikhoan/users/" + MA_TK_KHACH).with(dealer(MA_TK_DEALER)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value("Bạn chỉ xem được hồ sơ khách hàng của mình"));

        verify(taiKhoanService, never()).getUserTheoMa(anyInt());
    }

    @Test
    void getUserTheoMa_superAdmin_khongKiemTraPhamViDealer() throws Exception {
        mockMvc.perform(get("/api/taikhoan/users/" + MA_TK_KHACH).with(superAdmin(33)))
                .andExpect(status().isOk());

        verifyNoInteractions(appointmentService);
        verify(taiKhoanService).getUserTheoMa(MA_TK_KHACH);
    }
}
