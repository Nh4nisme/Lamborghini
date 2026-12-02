package com.lamborghini.dto.cauhinh.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LuuCauHinhEmailRequest(
        @NotBlank(message = "Email không được để trống")
        @Email(message = "Email không hợp lệ")
        String email,

        @NotBlank(message = "Họ không được để trống")
        @Size(max = 70, message = "Họ tối đa 70 ký tự")
        String ho,

        @NotBlank(message = "Tên không được để trống")
        @Size(max = 70, message = "Tên tối đa 70 ký tự")
        String ten,

        @NotBlank(message = "Mã chia sẻ không được để trống")
        @Size(max = 40, message = "Mã chia sẻ tối đa 40 ký tự")
        String maChiaSe
) {}