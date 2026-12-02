package com.lamborghini.dto.global;

import java.util.List;

//Son: bọc DTO thay cho entity DongXe / TinTuc
public record HomeResponse(
        List<DongXeResponse> dongXe,
        List<TinTucResponse> tinTuc
) {

}
