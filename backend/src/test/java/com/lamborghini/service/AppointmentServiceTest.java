package com.lamborghini.service;

import com.lamborghini.dto.dealer.lichhen.request.RejectAppointmentRequest;
import com.lamborghini.dto.lichhen.response.AppointmentDetailDTO;
import com.lamborghini.entity.*;
import com.lamborghini.enums.LoaiLichHen;
import com.lamborghini.enums.TrangThaiLichHen;
import com.lamborghini.exception.NotFoundException;
import com.lamborghini.repository.LichHenRepository;
import com.lamborghini.repository.NhanVienRepository;
import com.lamborghini.repository.TaiKhoanRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * Test UC012 (khách hủy lịch) và UC019 (Dealer xác nhận / từ chối lịch).
 * Chỉ mock repository, không cần DB. Mỗi hàm có cả ca thành công lẫn ca lỗi.
 */
@ExtendWith(MockitoExtension.class)
class AppointmentServiceTest {

    private static final Integer MA_LICH = 10;
    private static final Integer MA_TK_KHACH = 1;
    private static final Integer MA_TK_DEALER = 2;

    @Mock private LichHenRepository lichHenRepository;
    @Mock private TaiKhoanRepository taiKhoanRepository;
    @Mock private NhanVienRepository nhanVienRepository;

    @InjectMocks
    private AppointmentService appointmentService;

    private Showroom showroom;
    private NhanVien dealer;
    private LichHen lichHen;

    @BeforeEach
    void setUp() {
        showroom = new Showroom();
        showroom.setMaShowroom(1);
        showroom.setTenShowroom("Showroom HCM");

        TaiKhoan tkDealer = new TaiKhoan();
        tkDealer.setMaTaiKhoan(MA_TK_DEALER);
        tkDealer.setHoTen("Dealer A");

        dealer = new NhanVien();
        dealer.setMaNV(7);
        dealer.setTaiKhoan(tkDealer);
        dealer.setShowroom(showroom);

        Xe xe = new Xe();
        xe.setMaXe(5);
        xe.setTenPhienBan("Huracan EVO");

        lichHen = new LichHen();
        lichHen.setMaLichHen(MA_LICH);
        lichHen.setLoaiLichHen(LoaiLichHen.LAI_THU);
        lichHen.setTrangThaiLichHen(TrangThaiLichHen.CHO_XAC_NHAN);
        lichHen.setThoiGianHen(LocalDateTime.now().plusDays(3));
        lichHen.setEmailLienHe("khach@example.com");
        lichHen.setShowroom(showroom);
        lichHen.setXe(xe);
    }

    // ---------------- helper dựng dữ liệu cho test ----------------

    private void khachDangNhap(String email) {
        TaiKhoan tk = new TaiKhoan();
        tk.setMaTaiKhoan(MA_TK_KHACH);
        tk.setEmail(email);
        when(taiKhoanRepository.findById(MA_TK_KHACH)).thenReturn(Optional.of(tk));
    }

    private void lichTonTai() {
        when(lichHenRepository.findById(MA_LICH)).thenReturn(Optional.of(lichHen));
    }

    private void dealerDangNhap() {
        when(nhanVienRepository.findByTaiKhoan_MaTaiKhoan(MA_TK_DEALER)).thenReturn(dealer);
    }

    private ResponseStatusException baoLoi(Runnable action) {
        return assertThrows(ResponseStatusException.class, action::run);
    }

    // ---------------- UC012: cancelAppointment ----------------

    @Test
    void cancel_thanhCong_chuyenSangHuy() {
        lichTonTai();
        khachDangNhap("khach@example.com");

        AppointmentDetailDTO kq = appointmentService.cancelAppointment(MA_LICH, MA_TK_KHACH);

        assertEquals(TrangThaiLichHen.HUY, lichHen.getTrangThaiLichHen());
        assertEquals("HUY", kq.trangThai());
        verify(lichHenRepository).save(lichHen);
    }

    @Test
    void cancel_emailKhongKhopHoa_thuong_van_duocPhep() {
        lichTonTai();
        khachDangNhap("KHACH@Example.com"); // so sánh không phân biệt hoa thường

        assertDoesNotThrow(() -> appointmentService.cancelAppointment(MA_LICH, MA_TK_KHACH));
    }

    @Test
    void cancel_lichCuaNguoiKhac_403() {
        lichTonTai();
        khachDangNhap("nguoikhac@example.com");

        ResponseStatusException ex = baoLoi(() -> appointmentService.cancelAppointment(MA_LICH, MA_TK_KHACH));

        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
        verify(lichHenRepository, never()).save(any());
    }

    @Test
    void cancel_lichKhongTonTai_404() {
        when(lichHenRepository.findById(MA_LICH)).thenReturn(Optional.empty());

        assertThrows(NotFoundException.class, () -> appointmentService.cancelAppointment(MA_LICH, MA_TK_KHACH));
        verify(lichHenRepository, never()).save(any());
    }

    @Test
    void cancel_taiKhoanTokenKhongTonTai_401() {
        lichTonTai();
        when(taiKhoanRepository.findById(MA_TK_KHACH)).thenReturn(Optional.empty());

        ResponseStatusException ex = baoLoi(() -> appointmentService.cancelAppointment(MA_LICH, MA_TK_KHACH));

        assertEquals(HttpStatus.UNAUTHORIZED, ex.getStatusCode());
    }

    @Test
    void cancel_lichDaHuy_400() {
        lichHen.setTrangThaiLichHen(TrangThaiLichHen.HUY);
        lichTonTai();
        khachDangNhap("khach@example.com");

        ResponseStatusException ex = baoLoi(() -> appointmentService.cancelAppointment(MA_LICH, MA_TK_KHACH));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        verify(lichHenRepository, never()).save(any());
    }

    @Test
    void cancel_lichDaQuaGio_400() {
        lichHen.setThoiGianHen(LocalDateTime.now().minusHours(1));
        lichTonTai();
        khachDangNhap("khach@example.com");

        ResponseStatusException ex = baoLoi(() -> appointmentService.cancelAppointment(MA_LICH, MA_TK_KHACH));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        assertEquals(TrangThaiLichHen.CHO_XAC_NHAN, lichHen.getTrangThaiLichHen());
    }

    // ---------------- UC019: confirmAppointment ----------------

    @Test
    void confirm_lichChuaAiNhanCungShowroom_thanhCong() {
        lichTonTai();
        dealerDangNhap();

        AppointmentDetailDTO kq = appointmentService.confirmAppointment(MA_LICH, MA_TK_DEALER);

        assertEquals(TrangThaiLichHen.DA_XAC_NHAN, lichHen.getTrangThaiLichHen());
        assertSame(dealer, lichHen.getNhanVien(), "phải ghi Dealer tiếp nhận (ma_nv)");
        assertEquals("DA_XAC_NHAN", kq.trangThai());
        verify(lichHenRepository).save(lichHen);
    }

    @Test
    void confirm_lichDaXuLy_400() {
        lichHen.setTrangThaiLichHen(TrangThaiLichHen.DA_XAC_NHAN);
        lichTonTai();
        dealerDangNhap();

        ResponseStatusException ex = baoLoi(() -> appointmentService.confirmAppointment(MA_LICH, MA_TK_DEALER));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        verify(lichHenRepository, never()).save(any());
    }

    @Test
    void confirm_lichKhacShowroomChuaAiNhan_403() {
        Showroom khac = new Showroom();
        khac.setMaShowroom(99);
        lichHen.setShowroom(khac);
        lichTonTai();
        dealerDangNhap();

        ResponseStatusException ex = baoLoi(() -> appointmentService.confirmAppointment(MA_LICH, MA_TK_DEALER));

        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
    }

    @Test
    void confirm_lichCuaDealerKhac_403() {
        NhanVien dealerKhac = new NhanVien();
        dealerKhac.setMaNV(8);
        lichHen.setNhanVien(dealerKhac); // đã có người phụ trách khác
        lichTonTai();
        dealerDangNhap();

        ResponseStatusException ex = baoLoi(() -> appointmentService.confirmAppointment(MA_LICH, MA_TK_DEALER));

        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
    }

    @Test
    void confirm_taiKhoanKhongPhaiDealer_403() {
        when(nhanVienRepository.findByTaiKhoan_MaTaiKhoan(MA_TK_DEALER)).thenReturn(null);

        ResponseStatusException ex = baoLoi(() -> appointmentService.confirmAppointment(MA_LICH, MA_TK_DEALER));

        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
        verifyNoInteractions(lichHenRepository);
    }

    // ---------------- UC019: rejectAppointment ----------------

    @Test
    void reject_thanhCong_ghiLyDoVaDealer() {
        lichTonTai();
        dealerDangNhap();

        AppointmentDetailDTO kq = appointmentService.rejectAppointment(
                MA_LICH, new RejectAppointmentRequest("  Hết xe lái thử  "), MA_TK_DEALER);

        assertEquals(TrangThaiLichHen.TU_CHOI, lichHen.getTrangThaiLichHen());
        assertEquals("Hết xe lái thử", lichHen.getLyDoTuChoi(), "lý do phải được trim");
        assertSame(dealer, lichHen.getNhanVien());
        assertEquals("TU_CHOI", kq.trangThai());
        verify(lichHenRepository).save(lichHen);
    }

    @Test
    void reject_lyDoRong_400() {
        lichTonTai();
        dealerDangNhap();

        ResponseStatusException ex = baoLoi(() -> appointmentService.rejectAppointment(
                MA_LICH, new RejectAppointmentRequest("   "), MA_TK_DEALER));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        assertEquals("Vui lòng nhập lý do từ chối", ex.getReason());
        assertEquals(TrangThaiLichHen.CHO_XAC_NHAN, lichHen.getTrangThaiLichHen());
        verify(lichHenRepository, never()).save(any());
    }

    @Test
    void reject_requestNull_400() {
        lichTonTai();
        dealerDangNhap();

        ResponseStatusException ex = baoLoi(() -> appointmentService.rejectAppointment(MA_LICH, null, MA_TK_DEALER));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
    }

    @Test
    void reject_lichDaXuLy_400() {
        lichHen.setTrangThaiLichHen(TrangThaiLichHen.TU_CHOI);
        lichTonTai();
        dealerDangNhap();

        ResponseStatusException ex = baoLoi(() -> appointmentService.rejectAppointment(
                MA_LICH, new RejectAppointmentRequest("Lý do"), MA_TK_DEALER));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        verify(lichHenRepository, never()).save(any());
    }
}
