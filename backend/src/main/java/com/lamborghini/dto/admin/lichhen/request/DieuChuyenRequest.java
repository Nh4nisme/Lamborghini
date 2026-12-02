package com.lamborghini.dto.admin.lichhen.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

//Son: DTO này do s0nwchef tạo mới (commit 49c8caa) - UC037
// UC037: admin điều chuyển yêu cầu sang Dealer khác
public record DieuChuyenRequest(
        @NotNull(message = "Vui lòng chọn Dealer nhận yêu cầu")
        Integer maNvMoi,
        @NotBlank(message = "Lý do điều chuyển không được để trống")
        @Size(max = 500, message = "Lý do điều chuyển tối đa 500 ký tự")
        String lyDo
) { }
