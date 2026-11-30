package com.lamborghini.service;

import com.lamborghini.repository.QuanTriVienRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

// Kiểm tra cấp quyền của admin theo bảng quan_tri_vien.cap_quyen (dùng trong @PreAuthorize).
// SUPER_ADMIN làm được tất cả; admin khác chỉ làm được chức năng đúng cấp quyền của mình.
// Ví dụ: @PreAuthorize("@quyenAdmin.coQuyen(authentication, 'QUAN_LY_SAN_PHAM')")
@Component("quyenAdmin")
@RequiredArgsConstructor
public class QuyenAdminChecker {

    private static final String SUPER_ADMIN = "SUPER_ADMIN";

    private final QuanTriVienRepository quanTriVienRepository;

    public boolean coQuyen(Authentication authentication, String capQuyenYeuCau) {
        if (authentication == null || !(authentication.getPrincipal() instanceof Jwt jwt)) {
            return false;
        }
        Integer maTK = Integer.valueOf(jwt.getSubject());
        return quanTriVienRepository.findByTaiKhoan_MaTaiKhoan(maTK)
                .map(qt -> SUPER_ADMIN.equals(qt.getCapQuyen()) || capQuyenYeuCau.equals(qt.getCapQuyen()))
                .orElse(false);
    }
}
