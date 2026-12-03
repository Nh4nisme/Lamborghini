package com.lamborghini.controller;

import com.lamborghini.config.SecurityConfig;
import com.lamborghini.dto.global.MessageResponse;
import com.lamborghini.dto.thongbao.response.ThongBaoResponse;
import com.lamborghini.dto.thongbao.response.ThongBaoSummaryResponse;
import com.lamborghini.exception.NotFoundException;
import com.lamborghini.service.ThongBaoService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.List;

import static com.lamborghini.controller.TaiKhoanGiaLap.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// EX02: Thông báo hệ thống (Notification)
@WebMvcTest(ThongBaoController.class)
@Import(SecurityConfig.class)
@TestPropertySource(properties = "app.cors.allowed-origins=http://localhost:5173")
class ThongBaoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ThongBaoService thongBaoService;
    @MockitoBean
    private JwtDecoder jwtDecoder;

    @Test
    void getMyNotifications_daDangNhap_tra200() throws Exception {
        ThongBaoResponse item = new ThongBaoResponse(
                1, "DANG_KY", "Chào mừng bạn", false,
                LocalDateTime.of(2026, 3, 1, 9, 0), null, null
        );
        when(thongBaoService.getThongBaoCuaToi(35))
                .thenReturn(new ThongBaoSummaryResponse(List.of(item), 1L));

        mockMvc.perform(get("/api/notifications").with(khach(35)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.chuaDoc").value(1))
                .andExpect(jsonPath("$.danhSach[0].loai").value("DANG_KY"));

        verify(thongBaoService).getThongBaoCuaToi(35);
    }

    @Test
    void getUnreadCount_daDangNhap_tra200() throws Exception {
        when(thongBaoService.getSoLuongChuaDoc(22)).thenReturn(3L);

        mockMvc.perform(get("/api/notifications/unread-count").with(dealer(22)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.unreadCount").value(3));

        verify(thongBaoService).getSoLuongChuaDoc(22);
    }

    @Test
    void markAsRead_daDangNhap_tra200() throws Exception {
        when(thongBaoService.danhDauDaDoc(5, 35)).thenReturn(
                new ThongBaoResponse(5, "NHAC_LICH", "Nhắc lịch", true,
                        LocalDateTime.of(2026, 3, 1, 9, 0), 12, "LH-0012")
        );

        mockMvc.perform(put("/api/notifications/5/read").with(khach(35)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.daDoc").value(true))
                .andExpect(jsonPath("$.maYeuCau").value("LH-0012"));

        verify(thongBaoService).danhDauDaDoc(5, 35);
    }

    @Test
    void markAsRead_khongThuocVeUser_tra404() throws Exception {
        when(thongBaoService.danhDauDaDoc(99, 35))
                .thenThrow(new NotFoundException("Không tìm thấy thông báo"));

        mockMvc.perform(put("/api/notifications/99/read").with(khach(35)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Không tìm thấy thông báo"));
    }

    @Test
    void markAllAsRead_daDangNhap_tra200() throws Exception {
        when(thongBaoService.danhDauTatCaDaDoc(35))
                .thenReturn(new MessageResponse("Đã đánh dấu đọc 2 thông báo"));

        mockMvc.perform(put("/api/notifications/read-all").with(khach(35)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Đã đánh dấu đọc 2 thông báo"));

        verify(thongBaoService).danhDauTatCaDaDoc(35);
    }

    @Test
    void notifications_chuaDangNhap_tra401() throws Exception {
        mockMvc.perform(get("/api/notifications"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(put("/api/notifications/1/read"))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(thongBaoService);
    }
}
