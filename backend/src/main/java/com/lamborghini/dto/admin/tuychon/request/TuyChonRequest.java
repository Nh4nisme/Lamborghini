package com.lamborghini.dto.admin.tuychon.request;

import com.lamborghini.enums.TrangThaiTuyChonCauHinh;

import java.math.BigInteger;
import java.util.List;

// UC029: body thêm/sửa tùy chọn cấu hình
public record TuyChonRequest(
        Integer nhomTuyChon,
        String tenTuyChon,
        String thuocTinhPhu,
        String hinhAnh,
        BigInteger giaCongThem,
        TrangThaiTuyChonCauHinh trangThai,
        List<Integer> danhSachMaXe
) { }
