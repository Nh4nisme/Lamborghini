package com.lamborghini.service;

import com.lamborghini.entity.KhachHang;
import com.lamborghini.entity.TaiKhoan;
import com.lamborghini.enums.VaiTro;
import com.lamborghini.exception.BadRequestException;
import com.lamborghini.exception.ConflictException;
import com.lamborghini.exception.NotFoundException;
import com.lamborghini.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.ArrayList;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminServiceDeleteCustomerTest {

    @Mock
    private KhachHangRepository khachHangRepository;

    @Mock
    private TaiKhoanRepository taiKhoanRepository;

    @Mock
    private LichHenRepository lichHenRepository;

    @Mock
    private CauHinhRepository cauHinhRepository;

    @InjectMocks
    private AdminService adminService;

    private KhachHang khachHang;
    private TaiKhoan taiKhoan;

    @BeforeEach
    void setUp() {
        // Setup test data
        taiKhoan = new TaiKhoan();
        taiKhoan.setMaTaiKhoan(100);
        taiKhoan.setHoTen("Test Customer");
        taiKhoan.setEmail("test@example.com");
        taiKhoan.setVaiTro(VaiTro.CUSTOMER);

        khachHang = new KhachHang();
        khachHang.setMaKhachHang(50);
        khachHang.setTaiKhoan(taiKhoan);
        khachHang.setMaQuocGia("VN");
    }

    @Test
    void testXoaTaiKhoanKhachHang_ThanhCong() {
        // Given
        Integer maKH = 50;
        when(khachHangRepository.findById(maKH)).thenReturn(Optional.of(khachHang));
        when(lichHenRepository.existsByKhachHang_MaKhachHang(maKH)).thenReturn(false);
        when(cauHinhRepository.countByTaiKhoan_MaTaiKhoan(100)).thenReturn(0L);

        // When
        assertDoesNotThrow(() -> adminService.xoaTaiKhoanKhachHang(maKH));

        // Then
        verify(khachHangRepository).findById(maKH);
        verify(lichHenRepository).existsByKhachHang_MaKhachHang(maKH);
        verify(khachHangRepository).delete(khachHang);
        verify(taiKhoanRepository).delete(taiKhoan);
    }

    @Test
    void testXoaTaiKhoanKhachHang_KhongTimThayKhachHang() {
        // Given
        Integer maKH = 999;
        when(khachHangRepository.findById(maKH)).thenReturn(Optional.empty());

        // When & Then
        NotFoundException exception = assertThrows(
                NotFoundException.class,
                () -> adminService.xoaTaiKhoanKhachHang(maKH)
        );

        assertTrue(exception.getMessage().contains("Không tìm thấy khách hàng"));
        verify(khachHangRepository).findById(maKH);
        verify(khachHangRepository, never()).delete(any());
        verify(taiKhoanRepository, never()).delete(any());
    }

    @Test
    void testXoaTaiKhoanKhachHang_KhachHangCoLichHen() {
        // Given
        Integer maKH = 50;
        when(khachHangRepository.findById(maKH)).thenReturn(Optional.of(khachHang));
        when(lichHenRepository.existsByKhachHang_MaKhachHang(maKH)).thenReturn(true);
        when(lichHenRepository.countByKhachHang_MaKhachHang(maKH)).thenReturn(3L);

        // When & Then
        ConflictException exception = assertThrows(
                ConflictException.class,
                () -> adminService.xoaTaiKhoanKhachHang(maKH)
        );

        assertTrue(exception.getMessage().contains("yêu cầu báo giá/đặt chỗ"));
        verify(lichHenRepository).existsByKhachHang_MaKhachHang(maKH);
        verify(khachHangRepository, never()).delete(any());
        verify(taiKhoanRepository, never()).delete(any());
    }

    @Test
    void testXoaTaiKhoanKhachHang_XoaKhachHangCoCauHinh() {
        // Given
        Integer maKH = 50;
        when(khachHangRepository.findById(maKH)).thenReturn(Optional.of(khachHang));
        when(lichHenRepository.existsByKhachHang_MaKhachHang(maKH)).thenReturn(false);
        when(cauHinhRepository.countByTaiKhoan_MaTaiKhoan(100)).thenReturn(2L);
        when(cauHinhRepository.getAllByTaiKhoan_MaTaiKhoan(100)).thenReturn(new ArrayList<>());

        // When
        assertDoesNotThrow(() -> adminService.xoaTaiKhoanKhachHang(maKH));

        // Then
        verify(cauHinhRepository).deleteAll(any());
        verify(khachHangRepository).delete(khachHang);
        verify(taiKhoanRepository).delete(taiKhoan);
    }

    @Test
    void testXoaTaiKhoanKhachHang_KhongPhai_CUSTOMER() {
        // Given
        Integer maKH = 50;
        taiKhoan.setVaiTro(VaiTro.DEALER); // Not CUSTOMER
        when(khachHangRepository.findById(maKH)).thenReturn(Optional.of(khachHang));

        // When & Then
        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> adminService.xoaTaiKhoanKhachHang(maKH)
        );

        assertTrue(exception.getMessage().contains("Chỉ được phép xóa tài khoản của khách hàng"));
        verify(khachHangRepository, never()).delete(any());
        verify(taiKhoanRepository, never()).delete(any());
    }
}
