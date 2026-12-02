package com.lamborghini.controller;

import com.lamborghini.dto.customer.lichhen.request.AppointmentRequest;
import com.lamborghini.dto.customer.lichhen.response.AppointmentListDTO;
import com.lamborghini.dto.customer.lichhen.response.AppointmentResponse;
import com.lamborghini.dto.dealer.lichhen.response.DealerAppointmentListDTO;
import com.lamborghini.dto.dealer.lichhen.response.KhachHangLichHen;
import com.lamborghini.dto.lichhen.request.RescheduleAppointmentRequest;
import com.lamborghini.dto.lichhen.response.*;
import com.lamborghini.dto.dealer.lichhen.request.RejectAppointmentRequest;
import com.lamborghini.service.AppointmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class AppointmentController {
    private final AppointmentService appointmentService;

    @PostMapping("/appointment")
    public AppointmentResponse datLich(@Valid @RequestBody AppointmentRequest request, @AuthenticationPrincipal Jwt jwt) {
        Integer maTK = null;

        if(jwt != null) {
            maTK = Integer.valueOf(jwt.getSubject());
        }

        return appointmentService.datLich(request, maTK);
    }

    // Các API dưới đây đều lấy người dùng từ token (Jwt subject = maTK), không nhận id/email từ client
    @GetMapping("/appointments/my")
    public List<AppointmentListDTO> getMyAppointments(@AuthenticationPrincipal Jwt jwt) {
        return appointmentService.getMyAppointments(Integer.valueOf(jwt.getSubject()));
    }

    @GetMapping("/appointments/{id}")
    public AppointmentDetailDTO getMyAppointmentDetail(@PathVariable Integer id, @AuthenticationPrincipal Jwt jwt) {
        return appointmentService.getMyAppointmentDetail(id, Integer.valueOf(jwt.getSubject()));
    }

    @PutMapping("/appointments/{id}/cancel")
    public AppointmentDetailDTO cancelAppointment(@PathVariable Integer id, @AuthenticationPrincipal Jwt jwt) {
        return appointmentService.cancelAppointment(id, Integer.valueOf(jwt.getSubject()));
    }

    // UC012: đổi lịch hẹn của chính mình
    @PutMapping("/appointments/{id}")
    public AppointmentDetailDTO rescheduleAppointment(@PathVariable Integer id,
                                                      @Valid @RequestBody RescheduleAppointmentRequest request,
                                                      @AuthenticationPrincipal Jwt jwt) {
        return appointmentService.rescheduleAppointment(id, request, Integer.valueOf(jwt.getSubject()));
    }

    @GetMapping("/dealer/appointments")
    public List<DealerAppointmentListDTO> getDealerAppointments(@AuthenticationPrincipal Jwt jwt) {
        return appointmentService.getDealerAppointments(Integer.valueOf(jwt.getSubject()));
    }

    @GetMapping("/dealer/appointments/{id}")
    public AppointmentDetailDTO getDealerAppointmentDetail(@PathVariable Integer id, @AuthenticationPrincipal Jwt jwt) {
        return appointmentService.getDealerAppointmentDetail(id, Integer.valueOf(jwt.getSubject()));
    }

    @PutMapping("/appointment/dealer/{id}/confirm")
    public AppointmentDetailDTO confirmAppointment(@PathVariable Integer id, @AuthenticationPrincipal Jwt jwt) {
        return appointmentService.confirmAppointment(id, Integer.valueOf(jwt.getSubject()));
    }

    @PutMapping("/appointment/dealer/{id}/reject")
    public AppointmentDetailDTO rejectAppointment(@PathVariable Integer id, @Valid @RequestBody RejectAppointmentRequest request,
                                                  @AuthenticationPrincipal Jwt jwt) {
        return appointmentService.rejectAppointment(id, request, Integer.valueOf(jwt.getSubject()));
    }

    //UC020: trả về danh sách khách hàng của chính Dealer đang đăng nhập
    @GetMapping("/appointment/dealer/{id}/customers")
    public List<KhachHangLichHen> getDanhSachKhachHangCuaDealer(@PathVariable Integer id, @AuthenticationPrincipal Jwt jwt) {
        return appointmentService.getDanhSachKhachHangCuaDealer(id, Integer.valueOf(jwt.getSubject()));
    }
}
