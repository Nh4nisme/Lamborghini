package com.lamborghini.controller;

import com.lamborghini.dto.admin.tuychon.request.TuyChonRequest;
import com.lamborghini.dto.admin.tuychon.response.TuyChonAdminResponse;
import com.lamborghini.dto.admin.tuychon.response.XoaTuyChonResponse;
import com.lamborghini.service.AdminTuyChonService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// UC029: quản lý tùy chọn cấu hình, quyền ở SecurityConfig (ADMIN và ADMIN_QUAN_LY_SAN_PHAM)
@RestController
@RequestMapping("/api/admin/options")
@RequiredArgsConstructor
public class AdminTuyChonController {

    private final AdminTuyChonService adminTuyChonService;

    @GetMapping
    public List<TuyChonAdminResponse> getDanhSach(@RequestParam(required = false) Integer nhom) {
        return adminTuyChonService.getDanhSach(nhom);
    }

    @PostMapping
    public TuyChonAdminResponse them(@RequestBody TuyChonRequest request) {
        return adminTuyChonService.them(request);
    }

    @PutMapping("/{maTuyChon}")
    public TuyChonAdminResponse sua(@PathVariable Integer maTuyChon, @RequestBody TuyChonRequest request) {
        return adminTuyChonService.sua(maTuyChon, request);
    }

    @DeleteMapping("/{maTuyChon}")
    public XoaTuyChonResponse xoa(@PathVariable Integer maTuyChon) {
        return adminTuyChonService.xoa(maTuyChon);
    }
}
