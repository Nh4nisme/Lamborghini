package com.lamborghini.dto.global;

import com.lamborghini.entity.TinTuc;
import com.lamborghini.enums.LoaiTinTuc;
import com.lamborghini.enums.TrangThaiTinTuc;

import java.time.LocalDateTime;

//Son: DTO tin tức trả cho trang chủ, thay cho entity TinTuc (giữ nguyên tên trường JSON cũ)
public record TinTucResponse(
        Integer maTinTuc,
        String tieuDe,
        String noiDung,
        String hinhAnh,
        LoaiTinTuc loai,
        LocalDateTime ngayDang,
        TrangThaiTinTuc trangThai
) {
    public static TinTucResponse from(TinTuc t) {
        return new TinTucResponse(
                t.getMaTinTuc(),
                t.getTieuDe(),
                t.getNoiDung(),
                t.getHinhAnh(),
                t.getLoai(),
                t.getNgayDang(),
                t.getTrangThai()
        );
    }
}
