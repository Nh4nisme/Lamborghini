package com.lamborghini.controller;


import com.lamborghini.dto.cauhinh.reponse.ModelDetailResponse;
import com.lamborghini.dto.global.DongXeResponse;
import com.lamborghini.service.ModelService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/model")
@RequiredArgsConstructor
public class ModelController {
    private final ModelService modelService;


    // getAllDongXe: lấy tất cả dòng xe có trạng thái hiển thị
    @GetMapping("/getAllDongXe")
    public List<DongXeResponse> getAllDongXe() {
        return modelService.getAllDongXe();
    }

    //api cho trang model detail của một xe cụ thể
    @GetMapping("/{maDongXe}/modeldetail")
    public ModelDetailResponse getModelDetailTheoMaXe(@PathVariable("maDongXe") Integer maDongXe) {
        return modelService.getModelDetailTheoMaDongXe(maDongXe);
    }
}
