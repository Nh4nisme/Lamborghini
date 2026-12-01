package com.lamborghini.dto.admin.lichhen.response;

import java.time.LocalDateTime;

// UC035: Response cho danh sách yêu cầu/lịch hẹn của Admin
public record AdminAppointmentListResponse(
        Integer maLichHen,
        String maYeuCau,
        String loaiLichHen,
        String trangThai,
        LocalDateTime ngayTao,
        LocalDateTime thoiGianHen,
        String hoTenLienHe,
        String emailLienHe,
        String tenXe,
        String tenShowroom,
        String tenDealer,
        String moTaNgan
) {
}
