package com.lamborghini.dto.admin.taiKhoan.response;

import java.time.LocalDateTime;

public record DealerResponseAll(
        Integer maNV,
        Integer maTaiKhoan,
        String hoTen,
        String email,
        String sdt,
        Integer maShowroom,
        String tenShowroom,
        String trangThai,
        LocalDateTime ngayTao
) {
}
