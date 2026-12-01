package com.lamborghini.dto.admin.tuychon.response;

// daXoa = true: đã xóa hẳn; false: tùy chọn đang được dùng nên chỉ chuyển sang ẩn (AN)
public record XoaTuyChonResponse(boolean daXoa, String message) { }
