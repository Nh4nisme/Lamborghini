package com.lamborghini.service;

import com.lamborghini.dto.login.request.LoginRequest;
import com.lamborghini.dto.login.response.LoginResponse;
import com.lamborghini.entity.TaiKhoan;
import com.lamborghini.enums.TrangThaiTaiKhoan;
import com.lamborghini.enums.VaiTro;
import com.lamborghini.exception.ForbiddenException;
import com.lamborghini.repository.KhachHangRepository;
import com.lamborghini.repository.TaiKhoanRepository;
import com.lamborghini.repository.TokenBiThuHoiRepository;
import com.lamborghini.service.authentication.AuthService;
import com.lamborghini.service.authentication.EmailVerificationService;
import com.lamborghini.service.authentication.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

// UC033: Tài khoản bị khóa không thể đăng nhập
@ExtendWith(MockitoExtension.class)
class AuthServiceLockTest {

    @Mock
    private TaiKhoanRepository taiKhoanRepository;
    @Mock
    private KhachHangRepository khachHangRepository;
    @Mock
    private JwtService jwtService;
    @Mock
    private ApplicationEventPublisher eventPublisher;
    @Mock
    private EmailVerificationService emailVerificationService;
    @Mock
    private TokenBiThuHoiRepository tokenBiThuHoiRepository;
    @Mock
    private ThongBaoService thongBaoService;

    private PasswordEncoder passwordEncoder;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        authService = new AuthService(
                jwtService,
                taiKhoanRepository,
                khachHangRepository,
                passwordEncoder,
                eventPublisher,
                emailVerificationService,
                tokenBiThuHoiRepository,
                thongBaoService
        );
    }

    @Test
    void login_taiKhoanBiKhoa_nemForbiddenException() {
        TaiKhoan tk = new TaiKhoan();
        tk.setMaTaiKhoan(50);
        tk.setEmail("locked@example.com");
        tk.setMatKhau(passwordEncoder.encode("Secret123!"));
        tk.setVaiTro(VaiTro.CUSTOMER);
        tk.setTrangThai(TrangThaiTaiKhoan.BI_KHOA);

        when(taiKhoanRepository.findByEmailIgnoreCase("locked@example.com")).thenReturn(tk);

        ForbiddenException ex = assertThrows(ForbiddenException.class,
                () -> authService.login(new LoginRequest("locked@example.com", "Secret123!")));

        assertEquals("Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên", ex.getMessage());
        verifyNoInteractions(jwtService);
    }

    @Test
    void login_taiKhoanHoatDong_traVeToken() {
        TaiKhoan tk = new TaiKhoan();
        tk.setMaTaiKhoan(51);
        tk.setHoTen("Active User");
        tk.setEmail("active@example.com");
        tk.setMatKhau(passwordEncoder.encode("Secret123!"));
        tk.setVaiTro(VaiTro.CUSTOMER);
        tk.setTrangThai(TrangThaiTaiKhoan.HOAT_DONG);

        when(taiKhoanRepository.findByEmailIgnoreCase("active@example.com")).thenReturn(tk);
        when(jwtService.taoToken(tk)).thenReturn(new JwtService.Token("jwt-token", 3600L));

        LoginResponse res = authService.login(new LoginRequest("active@example.com", "Secret123!"));

        assertEquals("jwt-token", res.accessToken());
        assertEquals("active@example.com", res.nguoiDung().email());
        verify(taiKhoanRepository).datLaiKhiDangNhapDung(51);
    }
}
