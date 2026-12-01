package com.lamborghini.controller;


import com.lamborghini.dto.admin.customer.response.CustomerResponse;
import com.lamborghini.dto.admin.danhMucXe.request.CapNhatXeRequest;
import com.lamborghini.dto.admin.danhMucXe.request.SearchDanhMucXeRequest;
import com.lamborghini.dto.admin.danhMucXe.response.DanhMucXeResponse;
import com.lamborghini.dto.admin.danhMucXe.response.XeResponse;
import com.lamborghini.dto.admin.danhMucXe.response.XeChiTietResponse;
import com.lamborghini.dto.admin.lichhen.request.DieuChuyenRequest;
import com.lamborghini.dto.admin.lichhen.response.AdminAppointmentDetailResponse;
import com.lamborghini.dto.admin.lichhen.response.AdminAppointmentListResponse;
import com.lamborghini.dto.global.MessageResponse;
import com.lamborghini.service.AdminService;
import org.springframework.data.domain.Page;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import com.lamborghini.service.ModelService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final ModelService modelService;

    // ------------ chức năng danh mục xe của admin -----------------------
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
    //Cập nhật xe trong hệ thống
    @PatchMapping("/cars/{maXe}")
    public ResponseEntity<XeResponse> capNhatXeMotPhan(@PathVariable Integer maXe, @RequestBody CapNhatXeRequest request) {
        return ResponseEntity.ok(modelService.capNhatXeMotPhan(maXe, request));
    }
    // UC026: xem chi tiết một xe
    @GetMapping("/cars/{maXe}")
    public XeChiTietResponse getChiTietXe(@PathVariable Integer maXe) {
        return adminService.getChiTietXe(maXe);
    }
    // UC028: xóa xe (chỉ khi chưa có trong lịch hẹn/bản cấu hình nào)
    @DeleteMapping("/cars/{maXe}")
    public MessageResponse xoaXe(@PathVariable Integer maXe) {
        adminService.xoaXe(maXe);
        return new MessageResponse("Xóa xe thành công");
    }

    // ------------ yêu cầu / lịch hẹn của admin -----------------------
    // UC035: Xem danh sách toàn bộ yêu cầu/lịch hẹn có phân trang
    @GetMapping("/appointments")
    @PreAuthorize("hasRole('ADMIN')")
    public Page<AdminAppointmentListResponse> getAllAppointments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return adminService.getAllAppointments(page, size);
    }

    // UC036: xem chi tiết yêu cầu
    @GetMapping("/appointments/{id}")
    public AdminAppointmentDetailResponse getChiTietYeuCau(@PathVariable Integer id) {
        return adminService.getChiTietYeuCau(id);
    }
    // UC037: điều chuyển yêu cầu sang Dealer khác
    @PutMapping("/appointments/{id}/transfer")
    public AdminAppointmentDetailResponse dieuChuyenYeuCau(@PathVariable Integer id,
                                                           @RequestBody DieuChuyenRequest request,
                                                           @AuthenticationPrincipal Jwt jwt) {
        Integer maTK = Integer.valueOf(jwt.getSubject());
        return adminService.dieuChuyen(id, request, maTK);
    }

    // ------------ tài khoản customer của admin -----------------------
    //Xóa tài khoản customer
    @DeleteMapping("/customers/{maKH}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deleteCustomer(@PathVariable Integer maKH) {
        adminService.xoaTaiKhoanKhachHang(maKH);

        return ResponseEntity.ok(Map.of(
                "message", "Xóa tài khoản customer thành công",
                "maKH", maKH.toString()
        ));
    }

    // UC030: Xem danh sách tài khoản Customer có phân trang
    @GetMapping("/customers")
    @PreAuthorize("hasRole('ADMIN')")
    public Page<CustomerResponse> getAllCustomers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return adminService.getAllCustomers(page, size);
    }
}
