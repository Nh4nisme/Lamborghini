package com.lamborghini.dto.admin.taiKhoan.response;

import com.lamborghini.enums.TrangThaiTaiKhoan;

import java.time.LocalDateTime;

//Response cho danh sách tài khoản Customer
public record CustomerResponseAll(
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
