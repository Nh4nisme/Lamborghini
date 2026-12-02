package com.lamborghini.dto.customer.lichhen.request;

import com.lamborghini.enums.LoaiLichHen;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public record AppointmentRequest(
        @NotNull(message = "Vui lòng chọn loại lịch hẹn")
        LoaiLichHen loaiLichHen,

        @NotBlank(message = "Họ tên liên hệ không được để trống")
        @Size(max = 150, message = "Họ tên liên hệ tối đa 150 ký tự")
        String hoTenLienHe,

        @NotBlank(message = "Số điện thoại không được để trống")
        @Pattern(regexp = "^[0-9+\\-\\s]{8,15}$", message = "Số điện thoại không hợp lệ (8-15 ký tự)")
        String sdtLienHe,

        @NotBlank(message = "Email không được để trống")
        @Email(message = "Email không hợp lệ")
        @Size(max = 150, message = "Email tối đa 150 ký tự")
        String emailLienHe,

        @NotNull(message = "Vui lòng chọn showroom")
        Integer maShowroom,

        @NotNull(message = "Vui lòng chọn mẫu xe")
        Integer maXe,

        @NotNull(message = "Vui lòng chọn thời gian hẹn")
        @Future(message = "Thời gian hẹn phải ở trong tương lai")
        LocalDateTime thoiGianHen,

        @Size(max = 500, message = "Ghi chú tối đa 500 ký tự")
        String ghiChu,

        Integer maCauHinh
) {}