package com.lamborghini.dto.admin.tuychon.response;

import com.lamborghini.enums.TrangThaiTuyChonCauHinh;

import java.math.BigInteger;
import java.util.List;

public record TuyChonAdminResponse(
        Integer maTuyChon,
        Integer nhomTuyChon,
        String tenNhomTuyChon,
        String tenTuyChon,
        String thuocTinhPhu,
        String hinhAnh,
        BigInteger giaCongThem,
        TrangThaiTuyChonCauHinh trangThai,
        List<Integer> danhSachMaXe,
        long soCauHinhDangDung
) { }
