package com.lamborghini.controller;


import com.lamborghini.dto.admin.showroom.request.CapNhatShowroomRequest;
import com.lamborghini.dto.admin.showroom.response.ShowroomResponse;
import com.lamborghini.dto.admin.showroom.response.ShowroomDetailResponse;
import com.lamborghini.dto.admin.taiKhoan.request.CapNhatCustomerRequest;
import com.lamborghini.dto.admin.taiKhoan.response.CustomerResponseAll;
import com.lamborghini.dto.admin.danhMucXe.request.CapNhatXeRequest;

import com.lamborghini.dto.admin.danhMucXe.response.DanhMucXeResponse;
import com.lamborghini.dto.admin.danhMucXe.response.XeResponse;
import com.lamborghini.dto.admin.danhMucXe.response.XeChiTietResponse;
import com.lamborghini.dto.admin.lichhen.request.DieuChuyenRequest;
import com.lamborghini.dto.admin.lichhen.request.PhanCongRequest;
import com.lamborghini.dto.admin.lichhen.response.DealerPhuTrachResponse;
import com.lamborghini.dto.admin.lichhen.response.AdminAppointmentDetailResponse;
import com.lamborghini.dto.admin.lichhen.response.AdminAppointmentListResponse;
import com.lamborghini.dto.admin.taiKhoan.response.DealerResponseAll;
import com.lamborghini.dto.admin.taiKhoan.response.DealerListResponse;
import com.lamborghini.dto.global.MessageResponse;
import com.lamborghini.dto.admin.tuychon.request.TuyChonRequest;
import com.lamborghini.dto.admin.tuychon.response.TuyChonAdminResponse;
import com.lamborghini.dto.admin.tuychon.response.XoaTuyChonResponse;
import com.lamborghini.dto.admin.taiKhoan.response.CustomersResponseShowroom;
import com.lamborghini.repository.TaiKhoanRepository;
import com.lamborghini.service.AdminService;
import com.lamborghini.service.authentication.TaiKhoanService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import com.lamborghini.service.ModelService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Slf4j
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
    public List<DanhMucXeResponse> searchXeCuaDanhMucXeAdmin(@RequestParam String keyword) {
        return adminService.searchXeCuaDanhMucXeAdmin(keyword);
    }
    //Cập nhật xe trong hệ thống
    @PatchMapping("/cars/{maXe}")
    public ResponseEntity<XeResponse> capNhatXeMotPhan(@PathVariable Integer maXe, @Valid @RequestBody CapNhatXeRequest request) {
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
    // UC035: Xem danh sách toàn bộ yêu cầu/lịch hẹn có phân trang (SUPER_ADMIN)
    @GetMapping("/appointments")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public Page<AdminAppointmentListResponse> getAllAppointments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return adminService.getAllAppointments(page, size);
    }

    // UC035: Xem danh sách lịch hẹn thuộc showroom mình quản lý (ADMIN_QUAN_LY_SHOWROOM)
    @GetMapping("/appointments/qlshowroom")
    @PreAuthorize("hasRole('ADMIN_QUAN_LY_SHOWROOM')")
    public Page<AdminAppointmentListResponse> getAllAppointmentsForShowroomAdmin(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal Jwt jwt
    ) {
        Integer maTK = Integer.valueOf(jwt.getSubject());
        return adminService.getAllAppointmentsForShowroomAdmin(page, size, maTK);
    }

    // UC036: xem chi tiết yêu cầu
    @GetMapping("/appointments/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN_QUAN_LY_SHOWROOM')")
    public AdminAppointmentDetailResponse getChiTietYeuCau(@PathVariable Integer id, @AuthenticationPrincipal Jwt jwt) {
        Integer maTK = Integer.valueOf(jwt.getSubject());
        return adminService.getChiTietYeuCau(id, maTK);
    }
    // UC037: điều chuyển yêu cầu sang Dealer khác
    @PutMapping("/appointments/{id}/transfer")
    @PreAuthorize("hasRole('ADMIN_QUAN_LY_SHOWROOM')")
    public AdminAppointmentDetailResponse dieuChuyenYeuCau(@PathVariable Integer id,
                                                           @Valid @RequestBody DieuChuyenRequest request,
                                                           @AuthenticationPrincipal Jwt jwt) {
        Integer maTK = Integer.valueOf(jwt.getSubject());
        log.info("UC037: Admin {} điều chuyển lịch hẹn {} sang dealer {}", maTK, id, request.maNvMoi());
        return adminService.dieuChuyen(id, request, maTK);
    }

    // Dealer cùng showroom với yêu cầu, cho danh sách chọn khi phân công / điều chuyển
    @GetMapping("/appointments/{id}/dealers")
    public List<DealerPhuTrachResponse> getDealerCuaLichHen(@PathVariable Integer id) {
        return adminService.getDealerCuaLichHen(id);
    }

    // Phân công Dealer cho yêu cầu chưa có người phụ trách
    @PutMapping("/appointments/{id}/assign")
    public AdminAppointmentDetailResponse phanCongYeuCau(@PathVariable Integer id,
                                                        @Valid @RequestBody PhanCongRequest request,
                                                        @AuthenticationPrincipal Jwt jwt) {
        log.info("Admin {} phân công lịch hẹn {} cho dealer {}", jwt.getSubject(), id, request.maNv());
        return adminService.phanCong(id, request);
    }

    // ------------ tài khoản customer của admin -----------------------
    // UC030: Xem danh sách tài khoản Customer có phân trang
    @GetMapping("/customers")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public Page<CustomerResponseAll> getAllCustomers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return adminService.getAllCustomers(page, size);
    }
    
    // UC030: Lấy customer theo ID
    @GetMapping("/customers/{maKH}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN_QUAN_LY_SHOWROOM')")
    public CustomerResponseAll getCustomerById(@PathVariable Integer maKH, @AuthenticationPrincipal Jwt jwt) {
        Integer maTK = Integer.valueOf(jwt.getSubject());
        return adminService.getCustomerById(maKH, maTK);
    }
    
    // UC030: Cập nhật thông tin customer
    @PutMapping("/customers/{maKH}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public CustomerResponseAll capNhatCustomer(
            @PathVariable Integer maKH,
            @RequestBody @Valid CapNhatCustomerRequest request
    ) {
        return adminService.capNhatCustomer(maKH, request);
    }
    
    // UC030: Xóa tài khoản customer
    @DeleteMapping("/customers/{maKH}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<Map<String, String>> deleteCustomer(@PathVariable Integer maKH) {
        adminService.xoaTaiKhoanKhachHang(maKH);

        return ResponseEntity.ok(Map.of(
                "message", "Xóa tài khoản customer thành công",
                "maKH", maKH.toString()
        ));
    }
    //  lấy các tài khoản có lịch hẹn với showroom được admin login quản lý
    @GetMapping("/customers/qlshowroom")
    @PreAuthorize("hasRole('ADMIN_QUAN_LY_SHOWROOM')")
    public List<CustomersResponseShowroom> getAllTaiKhoanCoLichHenTaiCacShowroomDuocQuanLy(@AuthenticationPrincipal Jwt jwt) {
       return adminService.getAllTaiKhoanCoLichHenTaiCacShowroomDuocQuanLy(Integer.valueOf(jwt.getSubject()));
    }
    // lấy tất cả tài khoản dealer trong hệ thống
    @GetMapping("/dealers")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public List<DealerListResponse> getAllDealerTrongHeThong() {
        return adminService.getAllDealerTrongHeThong();
    }
    
    // lấy dealer theo ID
    @GetMapping("/dealers/{maNV}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN_QUAN_LY_SHOWROOM')")
    public DealerResponseAll getDealerById(@PathVariable Integer maNV, @AuthenticationPrincipal Jwt jwt) {
        Integer maTK = Integer.valueOf(jwt.getSubject());
        return adminService.getDealerById(maNV, maTK);
    }
    
    // lấy tất cả tài khoản dealer thuộc các showroom mà admin đang login quản lý
    @GetMapping("/dealers/qlshowroom")
    @PreAuthorize("hasRole('ADMIN_QUAN_LY_SHOWROOM')")
    public List<DealerListResponse> getAllDealerThuocCacShowroomDuocQuanLy(@AuthenticationPrincipal Jwt jwt) {
        return adminService.getAllDealerThuocCacShowroomDuocQuanLy(Integer.valueOf(jwt.getSubject()));
    }


    // ----------- chức năng showroom của admin--------------------
    // lấy tất cả showroom có trong hệ thống
    @GetMapping("/showrooms")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public List<ShowroomResponse> getAllShowroom() {
        return adminService.getAllShowroom();
    }

    // lấy chi tiết showroom theo ID
    @GetMapping("/showrooms/{maShowroom}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN_QUAN_LY_SHOWROOM')")
    public ShowroomDetailResponse getShowroomDetail(@PathVariable Integer maShowroom, @AuthenticationPrincipal Jwt jwt) {
        Integer maTK = Integer.valueOf(jwt.getSubject());
        return adminService.getShowroomDetail(maShowroom, maTK);
    }

    // cập nhật thông tin showroom
    @PutMapping("/showrooms/{maShowroom}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN_QUAN_LY_SHOWROOM')")
    public ShowroomDetailResponse capNhatShowroom(
            @PathVariable Integer maShowroom,
            @RequestBody @Valid CapNhatShowroomRequest request,
            @AuthenticationPrincipal Jwt jwt
    ) {
        Integer maTK = Integer.valueOf(jwt.getSubject());
        return adminService.capNhatShowroom(maShowroom, request, maTK);
    }


    // lấy tả cả dealer trực thuộc tại một showroom
    @GetMapping("/showrooms/{maShowroom}/dealers")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN_QUAN_LY_SHOWROOM')")
    public List<DealerResponseAll> getAllDealerTheoMaShowroom(@PathVariable("maShowroom") Integer maShowroom, @AuthenticationPrincipal Jwt jwt) {
        Integer maTK = Integer.valueOf(jwt.getSubject());
        return adminService.getAllDealerTheoMaShowroom(maShowroom, maTK);
    }
    // lấy tất cả showroom mà admin đang login quản lý
    @GetMapping("/showrooms/qlshowroom")
    @PreAuthorize("hasRole('ADMIN_QUAN_LY_SHOWROOM')")
    public List<ShowroomResponse> getShowroomDuocQuanLyBoiAdminDangLogin(@AuthenticationPrincipal Jwt jwt) {
        Integer maTK = Integer.valueOf(jwt.getSubject());
        return adminService.getShowroomDuocQuanLyBoiAdminDangLogin(maTK);
    }
    // =====================================================================
    // =============== UC029: Tùy chọn cấu hình (TuyChon) ==================
    // Quyền: /api/admin/options/** ở SecurityConfig (cùng quyền Danh mục xe)
    // =====================================================================
    @GetMapping("/options")
    public List<TuyChonAdminResponse> getDanhSachTuyChon(@RequestParam(required = false) Integer nhom) {
        return adminService.getDanhSachTuyChon(nhom);
    }

    @PostMapping("/options")
    public TuyChonAdminResponse themTuyChon(@Valid @RequestBody TuyChonRequest request) {
        return adminService.themTuyChon(request);
    }

    @PutMapping("/options/{maTuyChon}")
    public TuyChonAdminResponse suaTuyChon(@PathVariable Integer maTuyChon,@Valid @RequestBody TuyChonRequest request) {
        return adminService.suaTuyChon(maTuyChon, request);
    }

    @DeleteMapping("/options/{maTuyChon}")
    public XoaTuyChonResponse xoaTuyChon(@PathVariable Integer maTuyChon) {
        return adminService.xoaTuyChon(maTuyChon);
    }
}
