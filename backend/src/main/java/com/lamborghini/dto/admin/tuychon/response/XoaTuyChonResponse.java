package com.lamborghini.dto.admin.tuychon.response;

//Son: DTO này do s0nwchef tạo mới (commit b032d70) - UC029
// daXoa = true: đã xóa hẳn; false: tùy chọn đang được dùng nên chỉ chuyển sang ẩn (AN)
public record XoaTuyChonResponse(boolean daXoa, String message) { }
