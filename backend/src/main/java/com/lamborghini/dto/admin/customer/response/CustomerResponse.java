package com.lamborghini.dto.admin.customer.response;

import com.lamborghini.enums.TrangThaiTaiKhoan;

import java.time.LocalDateTime;

//Response cho danh sách tài khoản Customer
public record CustomerResponse(
        Integer maKhachHang,
        Integer maTaiKhoan,
        String hoTen,
        String email,
        String sdt,
        String maQuocGia,
        TrangThaiTaiKhoan trangThai,
        LocalDateTime ngayTao
) {
}
