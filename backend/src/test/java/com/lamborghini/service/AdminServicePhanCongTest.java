package com.lamborghini.service;

import com.lamborghini.dto.admin.lichhen.request.PhanCongRequest;
import com.lamborghini.dto.admin.lichhen.response.AdminAppointmentDetailResponse;
import com.lamborghini.dto.admin.lichhen.response.DealerPhuTrachResponse;
import com.lamborghini.entity.*;
import com.lamborghini.enums.LoaiLichHen;
import com.lamborghini.enums.TrangThaiLichHen;
import com.lamborghini.repository.LichHenRepository;
import com.lamborghini.repository.NhanVienRepository;
import com.lamborghini.repository.YeuCauDieuChuyenRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.function.Executable;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import com.lamborghini.exception.AppException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

// Phân công Dealer cho yêu cầu chưa có người phụ trách (s0nwchef)
@ExtendWith(MockitoExtension.class)
class AdminServicePhanCongTest {

    private static final int MA_LICH = 28;

    @Mock
    private LichHenRepository lichHenRepository;
    @Mock
    private NhanVienRepository nhanVienRepository;
    @Mock
    private ThongBaoService thongBaoService;
    // chuyenThanhChiTiet đọc lịch sử điều chuyển để dựng response
    @Mock
    private YeuCauDieuChuyenRepository yeuCauDieuChuyenRepository;

    @InjectMocks
    private AdminService adminService;

    private Showroom showroomHcm;
    private NhanVien dealerTest;
    private LichHen lichHen;

    @BeforeEach
    void setUp() {
        showroomHcm = showroom(2);
        dealerTest = dealer(7, "Dealer Test", showroomHcm);

        Xe xe = new Xe();
        xe.setMaXe(1);
        xe.setTenPhienBan("Revuelto");

        lichHen = new LichHen();
        lichHen.setMaLichHen(MA_LICH);
        lichHen.setLoaiLichHen(LoaiLichHen.TU_VAN);
        lichHen.setTrangThaiLichHen(TrangThaiLichHen.CHO_XAC_NHAN);
        lichHen.setThoiGianHen(LocalDateTime.now().plusDays(3));
        lichHen.setShowroom(showroomHcm);
        lichHen.setXe(xe);
    }

    private static Showroom showroom(int ma) {
        Showroom s = new Showroom();
        s.setMaShowroom(ma);
        s.setTenShowroom("Showroom " + ma);
        return s;
    }

    private static NhanVien dealer(int maNv, String hoTen, Showroom showroom) {
        TaiKhoan tk = new TaiKhoan();
        tk.setMaTaiKhoan(100 + maNv);
        tk.setHoTen(hoTen);
        tk.setEmail("dl" + maNv + "@lamborghini.vn");
        tk.setSdt("090000000" + maNv);

        NhanVien nv = new NhanVien();
        nv.setMaNV(maNv);
        nv.setTaiKhoan(tk);
        nv.setShowroom(showroom);
        return nv;
    }

    private static void assertLoi(HttpStatus status, String thongDiep, Executable goi) {
        AppException ex = assertThrows(AppException.class, goi);
        assertEquals(status, ex.getStatus());
        assertEquals(thongDiep, ex.getMessage());
    }

    private void khongDuocGhiGi() {
        verify(lichHenRepository, never()).save(any());
        verifyNoInteractions(thongBaoService);
    }

    // ---------------- phanCong ----------------

    @Test
    void phanCong_lichChuaCoDealer_ganDealerVaChuyenDaXacNhan() {
        when(lichHenRepository.findByIdWithDetails(MA_LICH)).thenReturn(lichHen);
        when(nhanVienRepository.findById(7)).thenReturn(Optional.of(dealerTest));

        AdminAppointmentDetailResponse ketQua = adminService.phanCong(MA_LICH, new PhanCongRequest(7));

        // Admin chỉ định thì coi như Dealer đã xác nhận
        assertSame(dealerTest, lichHen.getNhanVien());
        assertEquals(TrangThaiLichHen.DA_XAC_NHAN, lichHen.getTrangThaiLichHen());
        assertEquals("DA_XAC_NHAN", ketQua.trangThai());
        assertEquals("Dealer Test", ketQua.dealerHienTai().hoTen());
        verify(lichHenRepository).save(lichHen);
        verify(thongBaoService).thongBaoPhanCongDealer(lichHen, dealerTest);
    }

    @Test
    void phanCong_khongChonDealer_tra400() {
        assertLoi(HttpStatus.BAD_REQUEST, "Vui lòng chọn Dealer phụ trách",
                () -> adminService.phanCong(MA_LICH, new PhanCongRequest(null)));
        verifyNoInteractions(lichHenRepository);
        khongDuocGhiGi();
    }

    @Test
    void phanCong_lichDaXacNhan_tra400() {
        lichHen.setTrangThaiLichHen(TrangThaiLichHen.DA_XAC_NHAN);
        when(lichHenRepository.findByIdWithDetails(MA_LICH)).thenReturn(lichHen);

        assertLoi(HttpStatus.BAD_REQUEST, "Chỉ phân công được yêu cầu đang chờ xác nhận",
                () -> adminService.phanCong(MA_LICH, new PhanCongRequest(7)));
        khongDuocGhiGi();
    }

    @Test
    void phanCong_lichDaCoDealer_tra400() {
        lichHen.setNhanVien(dealer(4, "Ngô Thanh Mai", showroomHcm));
        when(lichHenRepository.findByIdWithDetails(MA_LICH)).thenReturn(lichHen);

        assertLoi(HttpStatus.BAD_REQUEST, "Yêu cầu đã có Dealer phụ trách, hãy dùng chức năng điều chuyển",
                () -> adminService.phanCong(MA_LICH, new PhanCongRequest(7)));
        verifyNoInteractions(nhanVienRepository);
        khongDuocGhiGi();
    }

    @Test
    void phanCong_dealerKhongTonTai_tra404() {
        when(lichHenRepository.findByIdWithDetails(MA_LICH)).thenReturn(lichHen);
        when(nhanVienRepository.findById(99)).thenReturn(Optional.empty());

        assertLoi(HttpStatus.NOT_FOUND, "Không tìm thấy Dealer",
                () -> adminService.phanCong(MA_LICH, new PhanCongRequest(99)));
        khongDuocGhiGi();
    }

    @Test
    void phanCong_dealerKhacShowroom_tra400() {
        when(lichHenRepository.findByIdWithDetails(MA_LICH)).thenReturn(lichHen);
        when(nhanVienRepository.findById(1)).thenReturn(Optional.of(dealer(1, "Đặng Hoàng Nam", showroom(1))));

        assertLoi(HttpStatus.BAD_REQUEST, "Dealer phải thuộc cùng showroom với yêu cầu",
                () -> adminService.phanCong(MA_LICH, new PhanCongRequest(1)));
        assertNull(lichHen.getNhanVien());
        khongDuocGhiGi();
    }

    // ---------------- getDealerCuaLichHen ----------------

    @Test
    void getDealerCuaLichHen_showroomCoHaiDealer_traDungDanhSach() {
        when(lichHenRepository.findByIdWithDetails(MA_LICH)).thenReturn(lichHen);
        when(nhanVienRepository.findDealerHoatDongTheoShowroom(2))
                .thenReturn(List.of(dealer(3, "Phan Đức Thịnh", showroomHcm), dealerTest));

        List<DealerPhuTrachResponse> ketQua = adminService.getDealerCuaLichHen(MA_LICH);

        assertEquals(2, ketQua.size());
        assertEquals(Integer.valueOf(3), ketQua.get(0).maNV());
        assertEquals("Dealer Test", ketQua.get(1).hoTen());
        assertEquals(Integer.valueOf(107), ketQua.get(1).maTaiKhoan());
        verify(nhanVienRepository).findDealerHoatDongTheoShowroom(2);
    }
}
