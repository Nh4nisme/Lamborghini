package com.lamborghini.dto.admin.lichhen.response;

import java.time.LocalDate;

public record LichSuDieuChuyenResponse(
        Integer maYeuCauDieuChuyen,
        String noiDungDieuChuyen,
        String trangThai,
        String dealerCu,
        String dealerMoi,
        String adminXuLy,
        String lyDoAdmin,
        LocalDate ngayDieuChuyen
) { }
