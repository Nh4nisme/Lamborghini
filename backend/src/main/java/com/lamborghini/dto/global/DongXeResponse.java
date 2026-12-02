package com.lamborghini.dto.global;

import com.lamborghini.entity.DongXe;
import com.lamborghini.enums.TrangThaiDongXe;

//Son: DTO dòng xe trả cho trang chủ / danh sách model, thay cho entity DongXe (giữ nguyên tên trường JSON cũ)
public record DongXeResponse(
        Integer maDongXe,
        String tenDongXe,
        String danhMuc,
        String moTa,
        TrangThaiDongXe trangThai,
        boolean noiBat,
        String hinhAnh
) {
    public static DongXeResponse from(DongXe d) {
        return new DongXeResponse(
                d.getMaDongXe(),
                d.getTenDongXe(),
                d.getDanhMuc(),
                d.getMoTa(),
                d.getTrangThai(),
                d.isNoiBat(),
                d.getHinhAnh()
        );
    }
}
