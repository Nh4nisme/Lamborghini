package com.lamborghini.dto.admin.showroom.request;

import jakarta.validation.constraints.NotBlank;

public record CapNhatShowroomRequest(
        @NotBlank(message = "Tên showroom không được để trống")
        String tenShowroom,

        @NotBlank(message = "Địa chỉ không được để trống")
        String diaChi,

        String khuVuc,

        String soDienThoai,

        String gioMoCua,

        String gioDongCua,

        String trangThai
) {
}
