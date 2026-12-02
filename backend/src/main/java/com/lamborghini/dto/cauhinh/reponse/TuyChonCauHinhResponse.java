package com.lamborghini.dto.cauhinh.reponse;

import com.lamborghini.entity.TuyChonCauHinh;
import com.lamborghini.enums.TrangThaiTuyChonCauHinh;

import java.math.BigInteger;

//Son - UC004: DTO tùy chọn cấu hình trả cho configurator, thay cho entity TuyChonCauHinh (giữ nguyên tên trường JSON cũ)
public record TuyChonCauHinhResponse(
        Integer maTuyChon,
        Integer nhomTuyChon,
        String tenTuyChon,
        String thuocTinhPhu,
        String hinhAnh,
        BigInteger giaCongThem,
        TrangThaiTuyChonCauHinh trangThai,
        String tenNhomTuyChon
) {
    public static TuyChonCauHinhResponse from(TuyChonCauHinh t) {
        return new TuyChonCauHinhResponse(
                t.getMaTuyChon(),
                t.getNhomTuyChon(),
                t.getTenTuyChon(),
                t.getThuocTinhPhu(),
                t.getHinhAnh(),
                t.getGiaCongThem(),
                t.getTrangThai(),
                t.getTenNhomTuyChon()
        );
    }
}
