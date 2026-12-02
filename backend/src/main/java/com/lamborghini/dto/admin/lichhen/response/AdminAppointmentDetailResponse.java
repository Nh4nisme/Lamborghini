package com.lamborghini.dto.admin.lichhen.response;

import java.time.LocalDateTime;
import com.lamborghini.dto.customer.lichhen.response.CauHinhLichHen;
import java.util.List;

// UC036: chi tiết yêu cầu/lịch hẹn cho admin
public record AdminAppointmentDetailResponse(
        Integer maLichHen,
        String maYeuCau,
        String loaiLichHen,
        String trangThai,
        LocalDateTime ngayTao,
        LocalDateTime thoiGianHen,
        String hoTenLienHe,
        String sdtLienHe,
        String emailLienHe,
        Integer maXe,
        String tenXe,
        Integer maShowroom,
        String tenShowroom,
        String ghiChu,
        String lyDoTuChoi,
        DealerPhuTrachResponse dealerHienTai,
        List<LichSuDieuChuyenResponse> lichSuDieuChuyen,
        String moTaNgan,
        CauHinhLichHen cauHinh
) { }
