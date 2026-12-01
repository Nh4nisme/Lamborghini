package com.lamborghini.dto.profile.response;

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
