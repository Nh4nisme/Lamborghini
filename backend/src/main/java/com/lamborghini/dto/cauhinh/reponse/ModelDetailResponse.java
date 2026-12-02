package com.lamborghini.dto.cauhinh.reponse;

import com.lamborghini.dto.admin.danhMucXe.response.PhuTungResponse;

import java.util.List;

//Son: bọc DTO thay cho entity Xe / PhuTungCoBan (giữ nguyên tên trường JSON cũ)
public record ModelDetailResponse(
        XeCauHinhResponse xe,
        List<PhuTungResponse> danhSachPhuTung
) {

}
