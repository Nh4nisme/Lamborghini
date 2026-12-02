package com.lamborghini.dto.admin.lichhen.response;

import java.time.LocalDate;

//Son: DTO này do s0nwchef tạo mới (commit 90ee7c6) - UC036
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
