package com.lamborghini.dto.admin.showroom.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CapNhatShowroomRequest(
        @NotBlank(message = "Tên showroom không được để trống")
        @Size(max = 150, message = "Tên showroom tối đa 150 ký tự")
        String tenShowroom,

        @NotBlank(message = "Địa chỉ không được để trống")
        @Size(max = 255, message = "Địa chỉ tối đa 255 ký tự")
        String diaChi,

        @Size(max = 100, message = "Khu vực tối đa 100 ký tự")
        String khuVuc,

        @NotBlank(message = "Số điện thoại không được để trống")
        @Pattern(regexp = "^[0-9+\\-\\s]{8,15}$", message = "Số điện thoại không hợp lệ (8-15 ký tự)")
        String soDienThoai,

        @Pattern(regexp = "^$|^([01]\\d|2[0-3]):[0-5]\\d$", message = "Giờ mở cửa phải theo định dạng HH:mm")
        String gioMoCua,

        @Pattern(regexp = "^$|^([01]\\d|2[0-3]):[0-5]\\d$", message = "Giờ đóng cửa phải theo định dạng HH:mm")
        String gioDongCua,

        String trangThai
) {}