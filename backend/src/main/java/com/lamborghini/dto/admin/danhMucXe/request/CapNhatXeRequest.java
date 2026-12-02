package com.lamborghini.dto.admin.danhMucXe.request;

import com.lamborghini.enums.TrangThaiXe;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import java.math.BigInteger;

public record CapNhatXeRequest(
        @Size(max = 150, message = "Tên phiên bản tối đa 150 ký tự")
        String tenPhienBan,

        @Min(value = 0, message = "Giá khởi điểm phải lớn hơn hoặc bằng 0")
        BigInteger giaKhoiDiem,

        @Size(max = 150, message = "Động cơ tối đa 150 ký tự")
        String dongCo,

        @Min(value = 1, message = "Công suất phải lớn hơn 0")
        Integer congSuat,

        @Min(value = 1, message = "Tốc độ tối đa phải lớn hơn 0")
        Integer tocDoToiDa,

        @Size(max = 255, message = "URL hình ảnh tối đa 255 ký tự")
        String hinhAnh,

        @Size(max = 1000, message = "Mô tả tối đa 1000 ký tự")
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
) {}