package com.lamborghini.dto.profile.response;

//Son: DTO này do s0nwchef tạo mới (commit 9f7c7ca) - UC021
// UC021: hồ sơ của Dealer đang đăng nhập, kèm showroom phụ trách
public record DealerProfileResponse(
        Integer maTaiKhoan,
        Integer maNV,
        String hoTen,
        String email,
        String sdt,
        String tenShowroom,
        String moTaNgan
) { }
