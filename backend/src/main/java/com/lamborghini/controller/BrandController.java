package com.lamborghini.controller;

import com.lamborghini.dto.tintuc.response.TinTucResponse;
import com.lamborghini.entity.TinTuc;
import com.lamborghini.service.BrandService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/brand")
public class BrandController {
    private final BrandService brandService;

    @GetMapping("/{maTinTuc}")
    public TinTucResponse getTinTucTheoId(@PathVariable("maTinTuc") Integer maTinTuc) {
        return brandService.getTinTucTheoId(maTinTuc);
    }
}
