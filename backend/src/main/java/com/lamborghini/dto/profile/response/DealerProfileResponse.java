package com.lamborghini.dto.profile.response;

/**
 * Response DTO cho profile của Dealer
 */
public record DealerProfileResponse(
        Integer maTaiKhoan,
        Integer maNV,
        String hoTen,
        String email,
        String sdt,
        String tenShowroom,
        String moTaNgan
) {
}
