package com.lamborghini.controller;


import com.lamborghini.dto.admin.danhMucXe.request.SearchDanhMucXeRequest;
import com.lamborghini.dto.admin.danhMucXe.response.DanhMucXeResponse;
import com.lamborghini.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    // ------------ chức năng danh mục xe cuar admin -----------------------
    // lấy toàn bộ xe trong hệ thống
    @GetMapping("/cars")
    public List<DanhMucXeResponse> getAllXeTrongHeThong() {
        return adminService.getAllXeTrongHeThong();
    }
    // lấy toàn bộ xe có trạng thái hiển thị trong hệ thống
    @GetMapping("/cars/hienThi")
    public List<DanhMucXeResponse> getAllXeDangHienThi() {
        return adminService.getAllXeDangHienThi();
    }
    // lấy toàn bộ xe có trạng thái bản nháp trong hệ thống
    @GetMapping("/cars/banNhap")
    public List<DanhMucXeResponse> getAllXeDangLaBanNhap() {
        return adminService.getAllXeDangLaBanNhap();
    }
    @GetMapping("/cars/searchDanhMucXe")
    public List<DanhMucXeResponse> searchXeCuaDanhMucXeAdmin(@RequestBody SearchDanhMucXeRequest req) {
        return adminService.searchXeCuaDanhMucXeAdmin(req);
    }


}
