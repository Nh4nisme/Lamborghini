package com.lamborghini.dto.cauhinh.reponse;

import com.lamborghini.entity.CauHinh;

import java.time.LocalDateTime;

//Son - UC014: DTO bản cấu hình đã lưu của tài khoản, thay cho entity CauHinh (không lộ tài khoản / chi tiết cấu hình)
public record CauHinhResponse(
        Integer maCauHinh,
        String tenCauHinh,
        String moTaNgan,
        Long tongGia,
        LocalDateTime ngayTao,
        String maChiaSe
) {
    public static CauHinhResponse from(CauHinh c) {
        return new CauHinhResponse(
                c.getMaCauHinh(),
                c.getTenCauHinh(),
                c.getMoTaNgan(),
                c.getTongGia(),
                c.getNgayTao(),
                c.getMaChiaSe()
        );
    }
}
