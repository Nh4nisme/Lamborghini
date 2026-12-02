package com.lamborghini.dto.cauhinh.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public record LuuCauHinhRequest(
        @NotNull(message = "Vui lòng chọn xe")
        Integer maXe,

        @NotBlank(message = "Tên cấu hình không được để trống")
        @Size(max = 150, message = "Tên cấu hình tối đa 150 ký tự")
        String tenCauHinh,

        @NotNull(message = "Tổng giá không được để trống")
        @Min(value = 0, message = "Tổng giá phải lớn hơn hoặc bằng 0")
        Long tongGia,

        @NotNull(message = "Danh sách tùy chọn không được để trống")
        List<Integer> danhSachMaTuyChon
) {}