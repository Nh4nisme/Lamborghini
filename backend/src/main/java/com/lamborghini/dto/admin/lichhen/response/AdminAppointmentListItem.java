package com.lamborghini.dto.admin.lichhen.response;

import java.time.LocalDateTime;

// UC035: một dòng trong danh sách yêu cầu/lịch hẹn của admin
public record AdminAppointmentListItem(
        Integer maLichHen,
        String maYeuCau,
        String loaiLichHen,
        String trangThai,
        LocalDateTime thoiGianHen,
        LocalDateTime ngayTao,
        String hoTenLienHe,
        String tenXe,
        Integer maShowroom,
        String tenShowroom,
        Integer maNV,
        String tenDealer
) { }
