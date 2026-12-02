package com.lamborghini.dto.dangky.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "Họ không được để trống")
        @Size(max = 70, message = "Họ tối đa 70 ký tự")
        String ho,

        @NotBlank(message = "Tên không được để trống")
        @Size(max = 70, message = "Tên tối đa 70 ký tự")
        String ten,

        @NotBlank(message = "Email không được để trống")
        @Email(message = "Email không hợp lệ")
        @Size(max = 150, message = "Email tối đa 150 ký tự")
        String email,

        @NotBlank(message = "Số điện thoại không được để trống")
        @Pattern(regexp = "^[0-9+\\-\\s]{8,15}$", message = "Số điện thoại không hợp lệ (8-15 ký tự)")
        String sdt,

        @NotBlank(message = "Vui lòng chọn quốc gia")
        String quocGia,

        @NotBlank(message = "Mật khẩu không được để trống")
        @Size(min = 12, max = 100, message = "Mật khẩu phải từ 12 đến 100 ký tự")
        @Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).+$",
                message = "Mật khẩu phải có ít nhất 1 chữ hoa, 1 chữ thường và 1 chữ số")
        String matKhau,

        @NotBlank(message = "Xác nhận mật khẩu không được để trống")
        String xacNhanMatKhau,

        @NotBlank(message = "Vui lòng xác thực email trước khi đăng ký")
        String emailVerificationToken
) {}