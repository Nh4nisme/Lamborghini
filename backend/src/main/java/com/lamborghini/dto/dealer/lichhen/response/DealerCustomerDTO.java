package com.lamborghini.dto.dealer.lichhen.response;

import java.time.LocalDateTime;

public record DealerCustomerDTO(
        Integer maKhachHang,
        String maHoSo,
        String hoTen,
        String email,
        String soDienThoai,
        String dongXeQuanTam,
        LocalDateTime lanGanNhat
) {
}
