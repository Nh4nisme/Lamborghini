package com.lamborghini.controller;

import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

// Dựng JWT giả cho test controller: subject = maTK, claim "role" = vai trò, authority = ROLE_<vai trò>
// (giống token thật do JwtService ký và JwtAuthenticationConverter trong SecurityConfig đọc)
final class TaiKhoanGiaLap {

    private TaiKhoanGiaLap() {
    }

    static RequestPostProcessor dangNhap(int maTK, String vaiTro) {
        return SecurityMockMvcRequestPostProcessors.jwt()
                .jwt(j -> j.subject(String.valueOf(maTK)).claim("role", vaiTro))
                .authorities(new SimpleGrantedAuthority("ROLE_" + vaiTro));
    }

    static RequestPostProcessor khach(int maTK) {
        return dangNhap(maTK, "CUSTOMER");
    }

    static RequestPostProcessor dealer(int maTK) {
        return dangNhap(maTK, "DEALER");
    }

    static RequestPostProcessor superAdmin(int maTK) {
        return dangNhap(maTK, "SUPER_ADMIN");
    }

    static RequestPostProcessor adminShowroom(int maTK) {
        return dangNhap(maTK, "ADMIN_QUAN_LY_SHOWROOM");
    }
}
