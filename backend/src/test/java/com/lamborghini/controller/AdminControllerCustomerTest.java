package com.lamborghini.controller;

import com.lamborghini.config.SecurityConfig;
import com.lamborghini.dto.admin.taiKhoan.request.CapNhatCustomerRequest;
import com.lamborghini.dto.admin.taiKhoan.response.CustomerResponseAll;
import com.lamborghini.dto.admin.taiKhoan.response.CustomersResponseShowroom;
import com.lamborghini.enums.TrangThaiTaiKhoan;
import com.lamborghini.exception.ConflictException;
import com.lamborghini.service.AdminService;
import com.lamborghini.service.ModelService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.List;

import static com.lamborghini.controller.TaiKhoanGiaLap.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// UC030 danh sách Customer, UC031 chi tiết Customer, UC032 xóa Customer, UC033 cập nhật Customer
@WebMvcTest(AdminController.class)
@Import(SecurityConfig.class)
@TestPropertySource(properties = "app.cors.allowed-origins=http://localhost:5173")
class AdminControllerCustomerTest {

    private static final int MA_TK_ADMIN = 33;
    private static final int MA_TK_SHOWROOM_ADMIN = 34;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AdminService adminService;
    @MockitoBean
    private ModelService modelService;
    @MockitoBean
    private JwtDecoder jwtDecoder;

    private static CustomerResponseAll customerMau() {
        return new CustomerResponseAll(
                50, 100, "Nguyễn Văn A", "a@example.com", "0901234567",
                "VN", TrangThaiTaiKhoan.HOAT_DONG, LocalDateTime.of(2026, 1, 1, 10, 0)
        );
    }

    // ---------------- UC030: Danh sách Customer ----------------

    @Test
    void getAllCustomers_superAdmin_tra200VaPhanTrang() throws Exception {
        when(adminService.getAllCustomers(1, 5)).thenReturn(
                new PageImpl<>(List.of(customerMau()), PageRequest.of(1, 5), 6)
        );

        mockMvc.perform(get("/api/admin/customers")
                        .param("page", "1")
                        .param("size", "5")
                        .with(superAdmin(MA_TK_ADMIN)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].maKhachHang").value(50))
                .andExpect(jsonPath("$.content[0].email").value("a@example.com"))
                .andExpect(jsonPath("$.totalElements").value(6));

        verify(adminService).getAllCustomers(1, 5);
    }

    @Test
    void getAllCustomers_khongDuQuyenHoacChuaDangNhap_tra403Va401() throws Exception {
        mockMvc.perform(get("/api/admin/customers"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/admin/customers").with(dealer(22)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/customers").with(khach(35)))
                .andExpect(status().isForbidden());

        verifyNoInteractions(adminService);
    }

    @Test
    void getCustomersShowroom_adminShowroom_tra200() throws Exception {
        when(adminService.getAllTaiKhoanCoLichHenTaiCacShowroomDuocQuanLy(MA_TK_SHOWROOM_ADMIN))
                .thenReturn(List.of(new CustomersResponseShowroom("KH-050", "Nguyễn Văn A", "HOAT_DONG", "a@example.com", "Dealer 1")));

        mockMvc.perform(get("/api/admin/customers/qlshowroom").with(adminShowroom(MA_TK_SHOWROOM_ADMIN)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].maKH").value("KH-050"));

        verify(adminService).getAllTaiKhoanCoLichHenTaiCacShowroomDuocQuanLy(MA_TK_SHOWROOM_ADMIN);
    }

    // ---------------- UC031: Chi tiết Customer (không trả mật khẩu) ----------------

    @Test
    void getCustomerById_superAdmin_tra200VaKhongCoMatKhau() throws Exception {
        when(adminService.getCustomerById(50, MA_TK_ADMIN)).thenReturn(customerMau());

        mockMvc.perform(get("/api/admin/customers/50").with(superAdmin(MA_TK_ADMIN)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.maKhachHang").value(50))
                .andExpect(jsonPath("$.email").value("a@example.com"))
                .andExpect(jsonPath("$.matKhau").doesNotExist())
                .andExpect(jsonPath("$.password").doesNotExist());

        verify(adminService).getCustomerById(50, MA_TK_ADMIN);
    }

    @Test
    void getCustomerById_adminShowroom_tra200() throws Exception {
        when(adminService.getCustomerById(50, MA_TK_SHOWROOM_ADMIN)).thenReturn(customerMau());

        mockMvc.perform(get("/api/admin/customers/50").with(adminShowroom(MA_TK_SHOWROOM_ADMIN)))
                .andExpect(status().isOk());

        verify(adminService).getCustomerById(50, MA_TK_SHOWROOM_ADMIN);
    }

    @Test
    void getCustomerById_dealerGoi_tra403() throws Exception {
        mockMvc.perform(get("/api/admin/customers/50").with(dealer(22)))
                .andExpect(status().isForbidden());

        verifyNoInteractions(adminService);
    }

    // ---------------- UC032: Xóa Customer ----------------

    @Test
    void deleteCustomer_superAdmin_tra200() throws Exception {
        mockMvc.perform(delete("/api/admin/customers/50").with(superAdmin(MA_TK_ADMIN)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Xóa tài khoản customer thành công"))
                .andExpect(jsonPath("$.maKH").value("50"));

        verify(adminService).xoaTaiKhoanKhachHang(50);
    }

    @Test
    void deleteCustomer_daCoLichHen_tra409() throws Exception {
        doThrow(new ConflictException("Không thể xóa vì khách hàng đã có yêu cầu báo giá/đặt chỗ"))
                .when(adminService).xoaTaiKhoanKhachHang(50);

        mockMvc.perform(delete("/api/admin/customers/50").with(superAdmin(MA_TK_ADMIN)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Không thể xóa vì khách hàng đã có yêu cầu báo giá/đặt chỗ"));
    }

    @Test
    void deleteCustomer_khachHang_tra403() throws Exception {
        mockMvc.perform(delete("/api/admin/customers/50").with(khach(35)))
                .andExpect(status().isForbidden());

        verifyNoInteractions(adminService);
    }

    // ---------------- UC033: Cập nhật Customer ----------------

    @Test
    void capNhatCustomer_superAdmin_tra200() throws Exception {
        CapNhatCustomerRequest req = new CapNhatCustomerRequest("Nguyễn Văn B", "b@example.com", "0912345678", "VN");
        when(adminService.capNhatCustomer(50, req)).thenReturn(
                new CustomerResponseAll(50, 100, "Nguyễn Văn B", "b@example.com", "0912345678",
                        "VN", TrangThaiTaiKhoan.HOAT_DONG, LocalDateTime.of(2026, 1, 1, 10, 0))
        );

        mockMvc.perform(put("/api/admin/customers/50").with(superAdmin(MA_TK_ADMIN))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"hoTen":"Nguyễn Văn B","email":"b@example.com","sdt":"0912345678","maQuocGia":"VN"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.hoTen").value("Nguyễn Văn B"))
                .andExpect(jsonPath("$.email").value("b@example.com"));

        verify(adminService).capNhatCustomer(50, req);
    }

    @Test
    void capNhatCustomer_duLieuKhongHopLe_tra400() throws Exception {
        mockMvc.perform(put("/api/admin/customers/50").with(superAdmin(MA_TK_ADMIN))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"hoTen":"Nguyễn Văn B","email":"email-sai","sdt":"0912345678","maQuocGia":"VN"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Email không hợp lệ"));

        verifyNoInteractions(adminService);
    }
}
