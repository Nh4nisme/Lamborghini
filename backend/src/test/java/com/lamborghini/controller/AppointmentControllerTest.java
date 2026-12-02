package com.lamborghini.controller;

import com.lamborghini.config.SecurityConfig;
import com.lamborghini.dto.dealer.lichhen.request.RejectAppointmentRequest;
import com.lamborghini.dto.lichhen.request.RescheduleAppointmentRequest;
import com.lamborghini.exception.NotFoundException;
import com.lamborghini.service.AppointmentService;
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

import java.time.LocalDateTime;
import java.util.List;

import static com.lamborghini.controller.TaiKhoanGiaLap.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// UC012, UC017-UC020: đúng URL, đúng mã HTTP, đúng vai trò, maTK lấy từ JWT (s0nwchef)
@WebMvcTest(AppointmentController.class)
@Import(SecurityConfig.class)
@TestPropertySource(properties = "app.cors.allowed-origins=http://localhost:5173")
class AppointmentControllerTest {

    private static final int MA_TK_KHACH = 35;
    private static final int MA_TK_DEALER = 22;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AppointmentService appointmentService;

    // SecurityConfig bật resource server nên cần bean JwtDecoder; token trong test do jwt() dựng sẵn
    @MockitoBean
    private JwtDecoder jwtDecoder;

    // ---------------- UC012: khách hàng ----------------

    @Test
    void getMyAppointments_khachHang_tra200VaDungMaTKTuToken() throws Exception {
        when(appointmentService.getMyAppointments(MA_TK_KHACH)).thenReturn(List.of());

        mockMvc.perform(get("/api/appointments/my").with(khach(MA_TK_KHACH)))
                .andExpect(status().isOk())
                .andExpect(content().json("[]"));

        verify(appointmentService).getMyAppointments(MA_TK_KHACH);
    }

    @Test
    void getMyAppointments_khongCoToken_tra401() throws Exception {
        mockMvc.perform(get("/api/appointments/my"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));

        verifyNoInteractions(appointmentService);
    }

    @Test
    void getMyAppointments_dealerGoi_tra403() throws Exception {
        mockMvc.perform(get("/api/appointments/my").with(dealer(MA_TK_DEALER)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value("Bạn không có quyền truy cập"));

        verifyNoInteractions(appointmentService);
    }

    @Test
    void cancelAppointment_khachHang_tra200() throws Exception {
        mockMvc.perform(put("/api/appointments/5/cancel").with(khach(MA_TK_KHACH)))
                .andExpect(status().isOk());

        verify(appointmentService).cancelAppointment(5, MA_TK_KHACH);
    }

    @Test
    void cancelAppointment_serviceBao400_traDungMessage() throws Exception {
        when(appointmentService.cancelAppointment(5, MA_TK_KHACH))
                .thenThrow(new BadRequestException("Lịch hẹn đã qua, không thể hủy"));

        mockMvc.perform(put("/api/appointments/5/cancel").with(khach(MA_TK_KHACH)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Lịch hẹn đã qua, không thể hủy"));
    }

    @Test
    void rescheduleAppointment_khachHang_tra200VaChuyenGioMoiChoService() throws Exception {
        mockMvc.perform(put("/api/appointments/5").with(khach(MA_TK_KHACH))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"thoiGianHen\":\"2026-12-20T09:00:00\"}"))
                .andExpect(status().isOk());

        verify(appointmentService).rescheduleAppointment(eq(5),
                eq(new RescheduleAppointmentRequest(LocalDateTime.of(2026, 12, 20, 9, 0))), eq(MA_TK_KHACH));
    }

    // ---------------- UC017-UC019: Dealer ----------------

    @Test
    void getDealerAppointments_dealer_tra200VaDungMaTK() throws Exception {
        when(appointmentService.getDealerAppointments(MA_TK_DEALER)).thenReturn(List.of());

        mockMvc.perform(get("/api/dealer/appointments").with(dealer(MA_TK_DEALER)))
                .andExpect(status().isOk());

        verify(appointmentService).getDealerAppointments(MA_TK_DEALER);
    }

    @Test
    void getDealerAppointments_khachHangGoi_tra403() throws Exception {
        mockMvc.perform(get("/api/dealer/appointments").with(khach(MA_TK_KHACH)))
                .andExpect(status().isForbidden());

        verifyNoInteractions(appointmentService);
    }

    @Test
    void getDealerAppointmentDetail_lichKhongTonTai_tra404() throws Exception {
        when(appointmentService.getDealerAppointmentDetail(999, MA_TK_DEALER))
                .thenThrow(new NotFoundException("Không tìm thấy lịch hẹn có id là: 999"));

        mockMvc.perform(get("/api/dealer/appointments/999").with(dealer(MA_TK_DEALER)))
                .andExpect(status().isNotFound());
    }

    @Test
    void confirmAppointment_dealer_tra200() throws Exception {
        mockMvc.perform(put("/api/appointment/dealer/28/confirm").with(dealer(MA_TK_DEALER)))
                .andExpect(status().isOk());

        verify(appointmentService).confirmAppointment(28, MA_TK_DEALER);
    }

    @Test
    void rejectAppointment_dealer_chuyenLyDoChoService() throws Exception {
        mockMvc.perform(put("/api/appointment/dealer/28/reject").with(dealer(MA_TK_DEALER))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"lyDoTuChoi\":\"Showroom bận lịch\"}"))
                .andExpect(status().isOk());

        verify(appointmentService).rejectAppointment(28, new RejectAppointmentRequest("Showroom bận lịch"), MA_TK_DEALER);
    }

    @Test
    void rejectAppointment_khachHangGoi_tra403() throws Exception {
        mockMvc.perform(put("/api/appointment/dealer/28/reject").with(khach(MA_TK_KHACH))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"lyDoTuChoi\":\"x\"}"))
                .andExpect(status().isForbidden());

        verify(appointmentService, never()).rejectAppointment(anyInt(), any(), anyInt());
    }

    // ---------------- Giai đoạn 4: hành vi đúng cần có, code hiện tại chưa làm ----------------
    // RejectAppointmentRequest chưa có @NotBlank, controller chưa gắn @Valid: lý do rỗng hiện chỉ bị chặn trong service.
    // Đúng chuẩn là chặn ở tầng request (400) trước khi gọi service.

    @Test
    @Disabled("Chờ sửa code: thêm @NotBlank vào RejectAppointmentRequest và @Valid vào AppointmentController.rejectAppointment (hiện trả 200)")
    void rejectAppointment_lyDoRong_tra400VaKhongGoiService() throws Exception {
        mockMvc.perform(put("/api/appointment/dealer/28/reject").with(dealer(MA_TK_DEALER))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"lyDoTuChoi\":\"\"}"))
                .andExpect(status().isBadRequest());

        verify(appointmentService, never()).rejectAppointment(anyInt(), any(), anyInt());
    }
}
