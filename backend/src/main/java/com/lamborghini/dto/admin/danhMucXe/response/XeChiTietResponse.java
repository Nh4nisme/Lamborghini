package com.lamborghini.dto.admin.danhMucXe.response;

import com.lamborghini.enums.TrangThaiXe;

import java.math.BigInteger;
import java.util.List;

//Son: DTO này do s0nwchef tạo mới (commit 603c16f) - UC026
// UC026: chi tiết đầy đủ của một xe cho admin
public record XeChiTietResponse(
        Integer maXe,
        String maHienThi,
        String tenPhienBan,
        BigInteger giaKhoiDiem,
        String dongCo,
        Integer congSuat,
        Integer tocDoToiDa,
        Integer giaToc,
        Integer tocDoDongCo,
        Integer phanKhoi,
        String hinhAnh,
        String moTa,
        TrangThaiXe trangThai,
        Integer maDongXe,
        String tenDongXe,
        List<PhuTungResponse> danhSachPhuTung
) { }
