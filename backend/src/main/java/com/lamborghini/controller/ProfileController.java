package com.lamborghini.controller;

import com.lamborghini.dto.profile.request.UpdateProfileRequest;
import com.lamborghini.dto.taikhoan.reponse.TaiKhoanResponse;
import com.lamborghini.service.AppointmentService;
import com.lamborghini.service.authentication.TaiKhoanService;
import com.lamborghini.dto.profile.response.DealerProfileResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ProfileController {

    private final TaiKhoanService taiKhoanService;
    private final AppointmentService appointmentService;

    // UC013/UC021: hồ sơ của chính người đang đăng nhập, lấy từ token (không nhận id từ client)
    //Son - UC013: lấy hồ sơ của tôi
    @GetMapping("/profile")
    public TaiKhoanResponse getProfile(@AuthenticationPrincipal Jwt jwt) {
        return taiKhoanService.getTaiKhoanTheoMa(Integer.valueOf(jwt.getSubject()));
    }

    //Son - UC013: cập nhật hồ sơ
    @PutMapping("/profile")
    public TaiKhoanResponse updateProfile(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody UpdateProfileRequest request) {
        return taiKhoanService.updateProfileCuaToi(Integer.valueOf(jwt.getSubject()), request);
    }

    //Son - UC021: hồ sơ Dealer
    @GetMapping("/dealer/profile")
    public DealerProfileResponse getDealerProfile(@AuthenticationPrincipal Jwt jwt) {
        return taiKhoanService.getDealerProfile(Integer.valueOf(jwt.getSubject()));
    }

    // Các API /taikhoan/** chỉ dành cho admin (và Dealer xem khách hàng), quyền ở SecurityConfig
    //Son
    @GetMapping("/taikhoan")
    public List<TaiKhoanResponse> getDanhSachTaiKhoan() {
        return taiKhoanService.getDanhSachTaiKhoan();
    }

    //Son
    @GetMapping("/taikhoan/{maTaiKhoan}")
    public TaiKhoanResponse getTaiKhoanTheoMa(@PathVariable Integer maTaiKhoan) {
        return taiKhoanService.getTaiKhoanTheoMa(maTaiKhoan);
    }

    //Son
    @GetMapping("/taikhoan/users")
    public List<TaiKhoanResponse> getDanhSachUser() {
        return taiKhoanService.getDanhSachUser();
    }

    // Admin xem mọi khách; Dealer chỉ xem khách có lịch hẹn trong phạm vi của mình
    //Son
    @GetMapping("/taikhoan/users/{maTaiKhoan}")
    public TaiKhoanResponse getUserTheoMa(@PathVariable Integer maTaiKhoan, @AuthenticationPrincipal Jwt jwt) {
        if ("DEALER".equals(jwt.getClaimAsString("role"))) {
            appointmentService.kiemTraDealerXemKhach(maTaiKhoan, Integer.valueOf(jwt.getSubject()));
        }
        return taiKhoanService.getUserTheoMa(maTaiKhoan);
    }

    //Son
    @GetMapping("/taikhoan/dealers")
    public List<TaiKhoanResponse> getDanhSachDealer() {
        return taiKhoanService.getDanhSachDealer();
    }

    //Son
    @GetMapping("/taikhoan/dealers/{maTaiKhoan}")
    public TaiKhoanResponse getDealerTheoMa(@PathVariable Integer maTaiKhoan) {
        return taiKhoanService.getDealerTheoMa(maTaiKhoan);
    }

    //Son
    @PutMapping("/taikhoan/users/{id}")
    public TaiKhoanResponse updateUser(@PathVariable Integer id,@Valid @RequestBody UpdateProfileRequest request) {
        return taiKhoanService.updateUser(id, request);
    }

    //Son
    @PutMapping("/taikhoan/dealers/{id}")
    public TaiKhoanResponse updateDealer(@PathVariable Integer id,@Valid @RequestBody UpdateProfileRequest request) {
        return taiKhoanService.updateDealer(id, request);
    }
}
