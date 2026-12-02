package com.lamborghini.dto.admin.taiKhoan.response;

public record DealerListResponse(
        String maNV,
        String hoTen,
        String tenShowroom,
        Long lichHenPhuTrach,
        String trangThai
) {
}
