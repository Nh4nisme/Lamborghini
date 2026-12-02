package com.lamborghini.dto.taikhoan.reponse;

import com.lamborghini.enums.TrangThaiTaiKhoan;
import com.lamborghini.enums.VaiTro;

import java.time.LocalDateTime;

//Son: DTO này do s0nwchef tạo mới (commit 7c998b3)
public record TaiKhoanResponse(
        Integer maTaiKhoan,
        String hoTen,
        String email,
        String sdt,
        VaiTro vaiTro,
        TrangThaiTaiKhoan trangThai,
        LocalDateTime ngayTao
) {
}
