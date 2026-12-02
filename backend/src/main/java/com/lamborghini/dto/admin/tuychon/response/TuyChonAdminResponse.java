package com.lamborghini.dto.admin.tuychon.response;

import com.lamborghini.enums.TrangThaiTuyChonCauHinh;

import java.math.BigInteger;
import java.util.List;

//Son: DTO này do s0nwchef tạo mới (commit b032d70) - UC029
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
