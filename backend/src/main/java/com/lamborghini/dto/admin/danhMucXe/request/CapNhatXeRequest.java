package com.lamborghini.dto.admin.danhMucXe.request;

import com.lamborghini.enums.TrangThaiXe;

import java.math.BigInteger;

public record CapNhatXeRequest(
        String tenPhienBan,
        BigInteger giaKhoiDiem,
        String dongCo,
        Integer congSuat,
        Integer tocDoToiDa,
        String hinhAnh,
        String moTa,
        TrangThaiXe trangThai,
        Integer maDongXe,
        Integer giaToc,
        Integer tocDoDongCo,
        Integer phanKhoi
) {}
