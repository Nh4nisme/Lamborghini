package com.lamborghini.service;

import com.lamborghini.dto.admin.danhMucXe.response.XeChiTietResponse;
import com.lamborghini.entity.DongXe;
import com.lamborghini.entity.PhuTungCoBan;
import com.lamborghini.entity.Xe;
import com.lamborghini.enums.TrangThaiXe;
import com.lamborghini.exception.NotFoundException;
import com.lamborghini.repository.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InOrder;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import com.lamborghini.exception.AppException;

import java.math.BigInteger;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.*;

// UC026 xem chi tiết xe, UC028 xóa xe (s0nwchef)
@ExtendWith(MockitoExtension.class)
class AdminServiceXeTest {

    @Mock
    private XeRepository xeRepository;
    @Mock
    private PhuTungCoBanRepository phuTungCoBanRepository;
    @Mock
    private LichHenRepository lichHenRepository;
    @Mock
    private ChiTietCauHinhRepository chiTietCauHinhRepository;
    @Mock
    private XeTuyChonCauHinhRepository xeTuyChonCauHinhRepository;

    @InjectMocks
    private AdminService adminService;

    private static Xe revuelto() {
        DongXe dongXe = new DongXe();
        dongXe.setMaDongXe(1);
        dongXe.setTenDongXe("Revuelto");

        Xe xe = new Xe();
        xe.setMaXe(1);
        xe.setTenPhienBan("Revuelto");
        xe.setGiaKhoiDiem(BigInteger.valueOf(38_000_000_000L));
        xe.setDongCo("V12 6.5L + 3 mô-tơ điện");
        xe.setCongSuat(1015);
        xe.setTocDoToiDa(350);
        xe.setGiaToc(25);
        xe.setTrangThai(TrangThaiXe.HIEN_THI);
        xe.setDongXe(dongXe);
        return xe;
    }

    private static PhuTungCoBan phuTung(int ma, String ten) {
        PhuTungCoBan p = new PhuTungCoBan();
        p.setMaPhuTung(ma);
        p.setTenPhuTung(ten);
        p.setMoTa("Mô tả " + ten);
        return p;
    }

    // ---------------- UC026 ----------------

    @Test
    void getChiTietXe_xeCoHaiPhuTung_traDuThongSoVaPhuTung() {
        when(xeRepository.findById(1)).thenReturn(Optional.of(revuelto()));
        when(phuTungCoBanRepository.findByXe_MaXe(1)).thenReturn(List.of(phuTung(1, "Powertrain"), phuTung(2, "LDVI")));

        XeChiTietResponse ketQua = adminService.getChiTietXe(1);

        assertEquals("MD-001", ketQua.maHienThi());
        assertEquals("Revuelto", ketQua.tenPhienBan());
        assertEquals(Integer.valueOf(1015), ketQua.congSuat());
        assertEquals(Integer.valueOf(1), ketQua.maDongXe());
        assertEquals("Revuelto", ketQua.tenDongXe());
        assertEquals(2, ketQua.danhSachPhuTung().size());
        assertEquals("LDVI", ketQua.danhSachPhuTung().get(1).tenPhuTung());
    }

    @Test
    void getChiTietXe_xeKhongTonTai_tra404() {
        when(xeRepository.findById(999)).thenReturn(Optional.empty());

        assertThrows(NotFoundException.class, () -> adminService.getChiTietXe(999));
        verifyNoInteractions(phuTungCoBanRepository);
    }

    // ---------------- UC028 ----------------

    @Test
    void xoaXe_khongCoLichHenVaCauHinh_xoaLienKetTruocRoiXoaXe() {
        Xe xe = revuelto();
        when(xeRepository.findById(1)).thenReturn(Optional.of(xe));
        when(lichHenRepository.countByXe_MaXe(1)).thenReturn(0L);
        when(chiTietCauHinhRepository.countByXe_MaXe(1)).thenReturn(0L);

        adminService.xoaXe(1);

        // xe_tuy_chon_cau_hinh không có ON DELETE CASCADE nên phải xóa trước, nếu không sẽ vướng khóa ngoại
        InOrder thuTu = inOrder(xeTuyChonCauHinhRepository, xeRepository);
        thuTu.verify(xeTuyChonCauHinhRepository).deleteByXe_MaXe(1);
        thuTu.verify(xeRepository).delete(xe);
    }

    @Test
    void xoaXe_dangCoLichHen_tra409() {
        when(xeRepository.findById(1)).thenReturn(Optional.of(revuelto()));
        when(lichHenRepository.countByXe_MaXe(1)).thenReturn(1L);
        when(chiTietCauHinhRepository.countByXe_MaXe(1)).thenReturn(0L);

        AppException ex = assertThrows(AppException.class, () -> adminService.xoaXe(1));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        assertTrue(ex.getMessage().contains("1 yêu cầu/lịch hẹn và 0 bản cấu hình"));
        verify(xeTuyChonCauHinhRepository, never()).deleteByXe_MaXe(anyInt());
        verify(xeRepository, never()).delete(any());
    }

    @Test
    void xoaXe_dangCoBanCauHinh_tra409() {
        when(xeRepository.findById(1)).thenReturn(Optional.of(revuelto()));
        when(lichHenRepository.countByXe_MaXe(1)).thenReturn(0L);
        when(chiTietCauHinhRepository.countByXe_MaXe(1)).thenReturn(3L);

        AppException ex = assertThrows(AppException.class, () -> adminService.xoaXe(1));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        assertTrue(ex.getMessage().contains("3 bản cấu hình"));
        verify(xeRepository, never()).delete(any());
    }

    @Test
    void xoaXe_xeKhongTonTai_tra404() {
        when(xeRepository.findById(999)).thenReturn(Optional.empty());

        assertThrows(NotFoundException.class, () -> adminService.xoaXe(999));
        verifyNoInteractions(lichHenRepository, chiTietCauHinhRepository, xeTuyChonCauHinhRepository);
        verify(xeRepository, never()).delete(any());
    }
}
