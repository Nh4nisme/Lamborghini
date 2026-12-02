package com.lamborghini.dto.profile.request;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

//Son: DTO này do s0nwchef tạo mới (commit 582eddd) - UC013
// Cập nhật một phần: trường null hoặc rỗng thì giữ nguyên giá trị cũ
public record UpdateProfileRequest(
        @Size(max = 100, message = "Họ tên tối đa 100 ký tự")
        String hoTen,
        @Pattern(regexp = "^$|^[0-9+\\-\\s]{8,15}$", message = "Số điện thoại không hợp lệ")
        String sdt
) {
}
