package com.lamborghini.dto.admin.xe.request;

import com.lamborghini.enums.TrangThaiXe;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import java.math.BigInteger;

/**
 * DTO cho partial update xe
 * TẤT CẢ các field đều OPTIONAL
 * Chỉ update field nào được gửi lên (không null)
 */
public record CapNhatXeMotPhanRequest(
        
        @Size(max = 100, message = "Tên phiên bản không được vượt quá 100 ký tự")
        String tenPhienBan,
        
        @Min(value = 0, message = "Giá khởi điểm phải lớn hơn hoặc bằng 0")
        BigInteger giaKhoiDiem,
        
        @Size(max = 100, message = "Thông tin động cơ không được vượt quá 100 ký tự")
        String dongCo,
        
        @Min(value = 0, message = "Công suất phải lớn hơn hoặc bằng 0")
        Integer congSuat,
        
        @Min(value = 0, message = "Tốc độ tối đa phải lớn hơn hoặc bằng 0")
        Integer tocDoToiDa,
        
        @Size(max = 500, message = "URL hình ảnh không được vượt quá 500 ký tự")
        String hinhAnh,
        
        @Size(max = 2000, message = "Mô tả không được vượt quá 2000 ký tự")
        String moTa,
        
        TrangThaiXe trangThai,
        
        @Min(value = 1, message = "Mã dòng xe không hợp lệ")
        Integer maDongXe,
        
        @Min(value = 0, message = "Gia tốc phải lớn hơn hoặc bằng 0")
        Integer giaToc,
        
        @Min(value = 0, message = "Tốc độ động cơ phải lớn hơn hoặc bằng 0")
        Integer tocDoDongCo,
        
        @Min(value = 0, message = "Phân khối phải lớn hơn hoặc bằng 0")
        Integer phanKhoi
) {
    /**
     * Kiểm tra xem có field nào được cung cấp không
     */
    public boolean hasAnyField() {
        return tenPhienBan != null ||
               giaKhoiDiem != null ||
               dongCo != null ||
               congSuat != null ||
               tocDoToiDa != null ||
               hinhAnh != null ||
               moTa != null ||
               trangThai != null ||
               maDongXe != null ||
               giaToc != null ||
               tocDoDongCo != null ||
               phanKhoi != null;
    }
}
