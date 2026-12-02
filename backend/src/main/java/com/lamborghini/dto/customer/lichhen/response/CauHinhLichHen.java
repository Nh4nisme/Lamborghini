package com.lamborghini.dto.customer.lichhen.response;

import com.lamborghini.entity.CauHinh;

// Cấu hình xe gắn với lịch hẹn (lich_hen.ma_cau_hinh), null nếu khách không đặt từ configurator
public record CauHinhLichHen(Integer maCauHinh, String tenCauHinh, String maChiaSe, Long tongGia) {

    public static CauHinhLichHen from(CauHinh cauHinh) {
        if (cauHinh == null) {
            return null;
        }
        return new CauHinhLichHen(cauHinh.getMaCauHinh(), cauHinh.getTenCauHinh(), cauHinh.getMaChiaSe(), cauHinh.getTongGia());
    }
}
