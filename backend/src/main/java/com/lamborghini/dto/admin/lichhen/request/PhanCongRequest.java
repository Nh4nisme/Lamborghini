package com.lamborghini.dto.admin.lichhen.request;

import jakarta.validation.constraints.NotNull;

//Son: DTO này do s0nwchef tạo mới (commit 9f7c7ca)
// Admin phân công Dealer cho yêu cầu chưa có người phụ trách
public record PhanCongRequest(
        @NotNull(message = "Vui lòng chọn Dealer phụ trách")
        Integer maNv
) { }
