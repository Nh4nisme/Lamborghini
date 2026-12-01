package com.lamborghini.dto.admin.taiKhoan.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

/**
 * UC030: Request DTO để cập nhật thông tin customer
 */
public record CapNhatCustomerRequest(
    @NotBlank(message = "Họ tên không được để trống")
    String hoTen,
    
    @NotBlank(message = "Email không được để trống")
    @Email(message = "Email không hợp lệ")
    String email,
    
    String sdt,
    
    String maQuocGia
) {
}