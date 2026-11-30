package com.lamborghini.dto.admin.danhMucXe.response;

import com.lamborghini.enums.TrangThaiXe;

import java.math.BigInteger;

public record XeResponse(
        Integer maXe,
        String tenPhienBan,
        BigInteger giaKhoiDiem,
        String dongCo,
        Integer congSuat,
        Integer tocDoToiDa,
        String hinhAnh,
        String moTa,
        TrangThaiXe trangThai,
        Integer maDongXe,
        String tenDongXe,
        Integer giaToc,
        Integer tocDoDongCo,
        Integer phanKhoi
) { }
