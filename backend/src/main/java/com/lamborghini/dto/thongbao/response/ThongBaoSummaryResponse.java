package com.lamborghini.dto.thongbao.response;

import java.util.List;

public record ThongBaoSummaryResponse(
        List<ThongBaoResponse> danhSach,
        long chuaDoc
) {
}
