package com.lamborghini.service;

import com.lamborghini.dto.admin.showroom.response.ShowroomResponse;
import com.lamborghini.dto.admin.taiKhoan.request.CapNhatCustomerRequest;
import com.lamborghini.dto.admin.taiKhoan.response.CustomerResponseAll;
import com.lamborghini.entity.KhachHang;
import com.lamborghini.entity.LichHen;
import com.lamborghini.entity.Showroom;
import com.lamborghini.entity.TaiKhoan;
import com.lamborghini.enums.TrangThaiTaiKhoan;
import com.lamborghini.enums.VaiTro;
import com.lamborghini.exception.BadRequestException;
import com.lamborghini.exception.ForbiddenException;
import com.lamborghini.exception.NotFoundException;
import com.lamborghini.repository.KhachHangRepository;
import com.lamborghini.repository.LichHenRepository;
import com.lamborghini.repository.ShowroomRepository;
import com.lamborghini.repository.TaiKhoanRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

// UC030 danh sách Customer, UC031 chi tiết Customer, UC033 cập nhật Customer
@ExtendWith(MockitoExtension.class)
class AdminServiceCustomerTest {

    @Mock
    private KhachHangRepository khachHangRepository;
    @Mock
    private TaiKhoanRepository taiKhoanRepository;
    @Mock
    private ShowroomRepository showroomRepository;
    @Mock
    private LichHenRepository lichHenRepository;

    @InjectMocks
    private AdminService adminService;

    private static KhachHang khachHangMau(VaiTro vaiTro) {
        TaiKhoan tk = new TaiKhoan();
        tk.setMaTaiKhoan(100);
        tk.setHoTen("Nguyễn Văn A");
        tk.setEmail("a@example.com");
        tk.setSdt("0901234567");
        tk.setMatKhau("hashed-secret");
        tk.setVaiTro(vaiTro);
        tk.setTrangThai(TrangThaiTaiKhoan.HOAT_DONG);
        tk.setNgayTao(LocalDateTime.of(2026, 1, 1, 10, 0));

        KhachHang kh = new KhachHang();
        kh.setMaKhachHang(50);
        kh.setTaiKhoan(tk);
        kh.setMaQuocGia("VN");
        return kh;
    }

    // ---------------- UC030 ----------------

    @Test
    void getAllCustomers_traVeDanhSachPhanTrang() {
        KhachHang kh = khachHangMau(VaiTro.CUSTOMER);
        when(khachHangRepository.findAllCustomersWithPagination(PageRequest.of(0, 10)))
                .thenReturn(new PageImpl<>(List.of(kh), PageRequest.of(0, 10), 1));

        Page<CustomerResponseAll> page = adminService.getAllCustomers(0, 10);

        assertEquals(1, page.getTotalElements());
        CustomerResponseAll item = page.getContent().get(0);
        assertEquals(50, item.maKhachHang());
        assertEquals("Nguyễn Văn A", item.hoTen());
        assertEquals("a@example.com", item.email());
        assertEquals(TrangThaiTaiKhoan.HOAT_DONG, item.trangThai());
    }

    // ---------------- UC031 ----------------

    @Test
    void getCustomerById_superAdmin_traChiTiet() {
        TaiKhoan admin = new TaiKhoan();
        admin.setMaTaiKhoan(33);
        admin.setVaiTro(VaiTro.SUPER_ADMIN);

        when(khachHangRepository.findById(50)).thenReturn(Optional.of(khachHangMau(VaiTro.CUSTOMER)));
        when(taiKhoanRepository.findByMaTaiKhoan(33)).thenReturn(admin);

        CustomerResponseAll res = adminService.getCustomerById(50, 33);

        assertEquals(50, res.maKhachHang());
        assertEquals("a@example.com", res.email());
        assertEquals("VN", res.maQuocGia());
    }

    @Test
    void getCustomerById_adminShowroom_ngoaiPhamViShowroom_tra403() {
        TaiKhoan adminSr = new TaiKhoan();
        adminSr.setMaTaiKhoan(34);
        adminSr.setVaiTro(VaiTro.ADMIN_QUAN_LY_SHOWROOM);

        Showroom srKhac = new Showroom();
        srKhac.setMaShowroom(9);
        LichHen lh = new LichHen();
        lh.setShowroom(srKhac);

        when(khachHangRepository.findById(50)).thenReturn(Optional.of(khachHangMau(VaiTro.CUSTOMER)));
        when(taiKhoanRepository.findByMaTaiKhoan(34)).thenReturn(adminSr);
        when(showroomRepository.getShowroomDuocQuanLyBoiAdminDangLogin(34)).thenReturn(
                List.of(new ShowroomResponse("SR-1", "HOAT_DONG", "Showroom HN", "HN"))
        );
        when(lichHenRepository.findByEmailLienHe("a@example.com")).thenReturn(List.of(lh));

        assertThrows(ForbiddenException.class, () -> adminService.getCustomerById(50, 34));
    }

    @Test
    void getCustomerById_khongTonTai_tra404() {
        when(khachHangRepository.findById(999)).thenReturn(Optional.empty());

        assertThrows(NotFoundException.class, () -> adminService.getCustomerById(999, 33));
    }

    // ---------------- UC033 ----------------

    @Test
    void capNhatCustomer_hopLe_capNhatThongTinVaLuu() {
        KhachHang kh = khachHangMau(VaiTro.CUSTOMER);
        when(khachHangRepository.findById(50)).thenReturn(Optional.of(kh));

        CapNhatCustomerRequest req = new CapNhatCustomerRequest("Trần Văn B", "b@example.com", "0987654321", "US");
        CustomerResponseAll res = adminService.capNhatCustomer(50, req);

        assertEquals("Trần Văn B", res.hoTen());
        assertEquals("b@example.com", res.email());
        assertEquals("0987654321", res.sdt());
        assertEquals("US", res.maQuocGia());
        verify(taiKhoanRepository).save(kh.getTaiKhoan());
        verify(khachHangRepository).save(kh);
    }

    @Test
    void capNhatCustomer_khongPhaiCustomer_tra400() {
        KhachHang kh = khachHangMau(VaiTro.DEALER);
        when(khachHangRepository.findById(50)).thenReturn(Optional.of(kh));

        CapNhatCustomerRequest req = new CapNhatCustomerRequest("B", "b@example.com", "0987654321", "VN");

        assertThrows(BadRequestException.class, () -> adminService.capNhatCustomer(50, req));
        verify(taiKhoanRepository, never()).save(any());
        verify(khachHangRepository, never()).save(any());
    }
}
