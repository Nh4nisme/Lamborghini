package com.lamborghini.dto.thongbao.response;

import java.time.LocalDateTime;

public record ThongBaoResponse(
        Integer maThongBao,
        String loai,
        String noiDung,
        boolean daDoc,
        LocalDateTime ngayTao,
        Integer maLichHen,
        String maYeuCau
) {
}
