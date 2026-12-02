package com.lamborghini.dto.cauhinh.reponse;

import java.util.List;

//Son: DTO này do s0nwchef tạo mới (commit c76b783) - UC004
public record ChiTietChiaSeResponse(
    Integer maCauHinh,
    String tenCauHinh,
    Long tongGia,
    String maChiaSe,
    Integer maXe,
    List<Integer> danhSachMaTuyChon
) {}
