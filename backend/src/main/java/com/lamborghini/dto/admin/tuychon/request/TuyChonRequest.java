package com.lamborghini.dto.admin.tuychon.request;

import com.lamborghini.enums.TrangThaiTuyChonCauHinh;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigInteger;
import java.util.List;

public record TuyChonRequest(
        @NotNull(message = "Vui lòng chọn nhóm tùy chọn")
        Integer nhomTuyChon,

        @NotBlank(message = "Tên tùy chọn không được để trống")
        @Size(max = 150, message = "Tên tùy chọn tối đa 150 ký tự")
        String tenTuyChon,

        @Size(max = 150, message = "Thuộc tính phụ tối đa 150 ký tự")
        String thuocTinhPhu,

        @NotBlank(message = "Hình ảnh không được để trống")
        @Size(max = 255, message = "Hình ảnh tối đa 255 ký tự")
        String hinhAnh,

        @NotNull(message = "Giá cộng thêm không được để trống")
        @Min(value = 0, message = "Giá cộng thêm phải lớn hơn hoặc bằng 0")
        BigInteger giaCongThem,

        TrangThaiTuyChonCauHinh trangThai,
        List<Integer> danhSachMaXe
) {}