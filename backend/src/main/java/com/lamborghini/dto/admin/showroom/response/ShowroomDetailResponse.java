package com.lamborghini.dto.admin.showroom.response;

public record ShowroomDetailResponse(
        String maShowroom,
        String tenShowroom,
        String diaChi,
        String khuVuc,
        String soDienThoai,
        String gioMoCua,
        String gioDongCua,
        String trangThai,
        Integer soDealers,
        Integer soYeuCau
) {
}
