package com.lamborghini.service;

import com.lamborghini.dto.customer.lichhen.response.AppointmentListDTO;
import com.lamborghini.dto.dealer.lichhen.request.RejectAppointmentRequest;
import com.lamborghini.dto.dealer.lichhen.response.DealerAppointmentListDTO;
import com.lamborghini.dto.dealer.lichhen.response.DealerCustomerDTO;
import com.lamborghini.dto.lichhen.request.RescheduleAppointmentRequest;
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
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

// UC012, UC017-UC020: lịch hẹn của khách hàng và Dealer (s0nwchef)
@ExtendWith(MockitoExtension.class)
class AppointmentServiceTest {

    private static final int MA_TK_KHACH = 35;
    private static final int MA_TK_DEALER = 22;

    @Mock
    private LichHenRepository lichHenRepository;
    @Mock
    private TaiKhoanRepository taiKhoanRepository;
    @Mock
    private NhanVienRepository nhanVienRepository;
    @Mock
    private ThongBaoService thongBaoService;

    @InjectMocks
    private AppointmentService appointmentService;

    private Showroom showroomHcm;
    private TaiKhoan khach;
    private NhanVien dealer;

    @BeforeEach
    void setUp() {
        showroomHcm = showroom(2, "Lamborghini TP. Hồ Chí Minh");

        khach = taiKhoan(MA_TK_KHACH, "Son Nguyen", "son@example.com");

        dealer = new NhanVien();
        dealer.setMaNV(7);
        dealer.setTaiKhoan(taiKhoan(MA_TK_DEALER, "Dealer Test", "dealer.test@lamborghini.com"));
        dealer.setShowroom(showroomHcm);
    }

    // ---------------- dữ liệu mẫu ----------------

    private static Showroom showroom(int ma, String ten) {
        Showroom s = new Showroom();
        s.setMaShowroom(ma);
        s.setTenShowroom(ten);
        return s;
    }

    private static TaiKhoan taiKhoan(int ma, String hoTen, String email) {
        TaiKhoan tk = new TaiKhoan();
        tk.setMaTaiKhoan(ma);
        tk.setHoTen(hoTen);
        tk.setEmail(email);
        return tk;
    }

    private LichHen lichHen(int ma, TrangThaiLichHen trangThai, LocalDateTime thoiGianHen) {
        Xe xe = new Xe();
        xe.setMaXe(1);
        xe.setTenPhienBan("Revuelto");

        LichHen lh = new LichHen();
        lh.setMaLichHen(ma);
        lh.setLoaiLichHen(LoaiLichHen.TU_VAN);
        lh.setTrangThaiLichHen(trangThai);
        lh.setThoiGianHen(thoiGianHen);
        lh.setNgayTao(LocalDateTime.now().minusDays(1));
        lh.setHoTenLienHe("Son Nguyen");
        lh.setSdtLienHe("0833756579");
        lh.setEmailLienHe("son@example.com");
        lh.setShowroom(showroomHcm);
        lh.setXe(xe);
        return lh;
    }

    private void khachDangNhap() {
        when(taiKhoanRepository.findById(MA_TK_KHACH)).thenReturn(Optional.of(khach));
    }

    private void dealerDangNhap() {
        when(nhanVienRepository.findByTaiKhoan_MaTaiKhoan(MA_TK_DEALER)).thenReturn(dealer);
    }

    private void coLich(LichHen lh) {
        when(lichHenRepository.findById(lh.getMaLichHen())).thenReturn(Optional.of(lh));
    }

    private static AppException assertLoi(HttpStatus status, String thongDiep, Executable goi) {
        AppException ex = assertThrows(AppException.class, goi);
        assertEquals(status, ex.getStatus());
        assertEquals(thongDiep, ex.getMessage());
        return ex;
    }

    // ---------------- UC012: khách xem lịch ----------------

    @Test
    void getMyAppointments_coHaiLich_traDungDanhSachCuaTaiKhoan() {
        khachDangNhap();
        when(lichHenRepository.findLichCuaKhach(MA_TK_KHACH, "son@example.com")).thenReturn(List.of(
                lichHen(5, TrangThaiLichHen.CHO_XAC_NHAN, LocalDateTime.now().plusDays(3)),
                lichHen(28, TrangThaiLichHen.DA_XAC_NHAN, LocalDateTime.now().plusDays(5))));

        List<AppointmentListDTO> ketQua = appointmentService.getMyAppointments(MA_TK_KHACH);

        assertEquals(2, ketQua.size());
        assertEquals("LH-0005", ketQua.get(0).maYeuCau());
        assertEquals("TU_VAN - Revuelto", ketQua.get(0).tieuDe());
        assertEquals("LH-0028", ketQua.get(1).maYeuCau());
        verify(lichHenRepository).findLichCuaKhach(MA_TK_KHACH, "son@example.com");
    }

    @Test
    void getMyAppointments_taiKhoanKhongTonTai_tra401() {
        when(taiKhoanRepository.findById(MA_TK_KHACH)).thenReturn(Optional.empty());

        assertLoi(HttpStatus.UNAUTHORIZED, "Không tìm thấy tài khoản đang đăng nhập",
                () -> appointmentService.getMyAppointments(MA_TK_KHACH));
        verify(lichHenRepository, never()).findLichCuaKhach(any(), anyString());
    }

    // Lịch gắn ma_kh của chính khách: email liên hệ khác email tài khoản (admin đã đổi email) vẫn xem được
    @Test
    void getMyAppointmentDetail_lichCoMaKhDaDoiEmail_vanXemDuoc() {
        khachDangNhap();
        LichHen lh = lichHen(5, TrangThaiLichHen.CHO_XAC_NHAN, LocalDateTime.now().plusDays(3));
        lh.setEmailLienHe("emailcu@example.com");
        KhachHang kh = new KhachHang();
        kh.setTaiKhoan(khach);
        lh.setKhachHang(kh);
        coLich(lh);

        AppointmentDetailDTO ketQua = appointmentService.getMyAppointmentDetail(5, MA_TK_KHACH);

        assertEquals("LH-0005", ketQua.maYeuCau());
    }

    // Lịch có ma_kh của người khác thì trùng email cũng không xem được
    @Test
    void getMyAppointmentDetail_lichCoMaKhNguoiKhacCungEmail_tra403() {
        khachDangNhap();
        LichHen lh = lichHen(5, TrangThaiLichHen.CHO_XAC_NHAN, LocalDateTime.now().plusDays(3));
        KhachHang nguoiKhac = new KhachHang();
        nguoiKhac.setTaiKhoan(taiKhoan(99, "Nguoi Khac", "khac@example.com"));
        lh.setKhachHang(nguoiKhac);
        coLich(lh);

        assertLoi(HttpStatus.FORBIDDEN, "Bạn không có quyền xem lịch hẹn này",
                () -> appointmentService.getMyAppointmentDetail(5, MA_TK_KHACH));
    }

    @Test
    void getMyAppointmentDetail_lichCuaNguoiKhac_tra403() {
        khachDangNhap();
        LichHen lh = lichHen(5, TrangThaiLichHen.CHO_XAC_NHAN, LocalDateTime.now().plusDays(3));
        lh.setEmailLienHe("nguoikhac@example.com");
        coLich(lh);

        assertLoi(HttpStatus.FORBIDDEN, "Bạn không có quyền xem lịch hẹn này",
                () -> appointmentService.getMyAppointmentDetail(5, MA_TK_KHACH));
    }

    @Test
    void getMyAppointmentDetail_lichKhongTonTai_tra404() {
        when(lichHenRepository.findById(999)).thenReturn(Optional.empty());

        assertThrows(NotFoundException.class, () -> appointmentService.getMyAppointmentDetail(999, MA_TK_KHACH));
    }

    // ---------------- UC012: hủy lịch ----------------

    @Test
    void cancelAppointment_lichSapToi_chuyenSangHuy() {
        khachDangNhap();
        LichHen lh = lichHen(5, TrangThaiLichHen.CHO_XAC_NHAN, LocalDateTime.now().plusDays(1));
        coLich(lh);

        AppointmentDetailDTO ketQua = appointmentService.cancelAppointment(5, MA_TK_KHACH);

        assertEquals("HUY", ketQua.trangThai());
        assertEquals(TrangThaiLichHen.HUY, lh.getTrangThaiLichHen());
        verify(lichHenRepository).save(lh);
        verify(thongBaoService).thongBaoHuyLichHen(lh);
    }

    @Test
    void cancelAppointment_lichDaBiTuChoi_tra400() {
        khachDangNhap();
        coLich(lichHen(5, TrangThaiLichHen.TU_CHOI, LocalDateTime.now().plusDays(1)));

        assertLoi(HttpStatus.BAD_REQUEST, "Chỉ hủy được lịch hẹn đang chờ hoặc đã xác nhận",
                () -> appointmentService.cancelAppointment(5, MA_TK_KHACH));
        verify(lichHenRepository, never()).save(any());
        verifyNoInteractions(thongBaoService);
    }

    @Test
    void cancelAppointment_lichDaQua_tra400() {
        khachDangNhap();
        coLich(lichHen(5, TrangThaiLichHen.DA_XAC_NHAN, LocalDateTime.now().minusHours(2)));

        assertLoi(HttpStatus.BAD_REQUEST, "Lịch hẹn đã qua, không thể hủy",
                () -> appointmentService.cancelAppointment(5, MA_TK_KHACH));
        verify(lichHenRepository, never()).save(any());
    }

    // ---------------- UC012: đổi lịch ----------------

    @Test
    void rescheduleAppointment_hopLe_doiGioVaQuayVeChoXacNhan() {
        khachDangNhap();
        LichHen lh = lichHen(5, TrangThaiLichHen.DA_XAC_NHAN, LocalDateTime.now().plusDays(3));
        coLich(lh);
        LocalDateTime gioMoi = LocalDateTime.now().plusDays(5).withHour(9).withMinute(0).withSecond(0).withNano(0);

        AppointmentDetailDTO ketQua = appointmentService.rescheduleAppointment(5, new RescheduleAppointmentRequest(gioMoi), MA_TK_KHACH);

        assertEquals(gioMoi, lh.getThoiGianHen());
        assertEquals(TrangThaiLichHen.CHO_XAC_NHAN, lh.getTrangThaiLichHen());
        assertEquals("CHO_XAC_NHAN", ketQua.trangThai());
        verify(lichHenRepository).save(lh);
        verify(thongBaoService).thongBaoDoiLichHen(lh);
    }

    @Test
    void rescheduleAppointment_lichDaHuy_tra400() {
        khachDangNhap();
        coLich(lichHen(5, TrangThaiLichHen.HUY, LocalDateTime.now().plusDays(3)));

        assertLoi(HttpStatus.BAD_REQUEST, "Chỉ đổi được lịch hẹn đang chờ hoặc đã xác nhận",
                () -> appointmentService.rescheduleAppointment(5,
                        new RescheduleAppointmentRequest(LocalDateTime.now().plusDays(5)), MA_TK_KHACH));
        verify(lichHenRepository, never()).save(any());
    }

    @Test
    void rescheduleAppointment_conDuoi24Gio_tra400() {
        khachDangNhap();
        coLich(lichHen(5, TrangThaiLichHen.CHO_XAC_NHAN, LocalDateTime.now().plusHours(10)));

        assertLoi(HttpStatus.BAD_REQUEST, "Chỉ đổi được lịch trước giờ hẹn ít nhất 24 giờ",
                () -> appointmentService.rescheduleAppointment(5,
                        new RescheduleAppointmentRequest(LocalDateTime.now().plusDays(5)), MA_TK_KHACH));
        verify(lichHenRepository, never()).save(any());
    }

    @Test
    void rescheduleAppointment_khongChonGioMoi_tra400() {
        khachDangNhap();
        coLich(lichHen(5, TrangThaiLichHen.CHO_XAC_NHAN, LocalDateTime.now().plusDays(3)));

        assertLoi(HttpStatus.BAD_REQUEST, "Vui lòng chọn ngày giờ hẹn mới",
                () -> appointmentService.rescheduleAppointment(5, new RescheduleAppointmentRequest(null), MA_TK_KHACH));
        verify(lichHenRepository, never()).save(any());
    }

    @Test
    void rescheduleAppointment_gioMoiLaHomNay_tra400() {
        khachDangNhap();
        coLich(lichHen(5, TrangThaiLichHen.CHO_XAC_NHAN, LocalDateTime.now().plusDays(3)));

        assertLoi(HttpStatus.BAD_REQUEST, "Ngày hẹn mới phải từ ngày mai trở đi",
                () -> appointmentService.rescheduleAppointment(5,
                        new RescheduleAppointmentRequest(LocalDateTime.now()), MA_TK_KHACH));
        verify(lichHenRepository, never()).save(any());
    }

    @Test
    void rescheduleAppointment_trungGioCu_tra400() {
        khachDangNhap();
        LocalDateTime gioCu = LocalDateTime.now().plusDays(3);
        coLich(lichHen(5, TrangThaiLichHen.CHO_XAC_NHAN, gioCu));

        assertLoi(HttpStatus.BAD_REQUEST, "Thời gian mới trùng với lịch hiện tại",
                () -> appointmentService.rescheduleAppointment(5, new RescheduleAppointmentRequest(gioCu), MA_TK_KHACH));
        verify(lichHenRepository, never()).save(any());
    }

    // ---------------- UC017, UC018: Dealer xem lịch ----------------

    @Test
    void getDealerAppointments_dealerCoShowroom_layTheoMaNvVaShowroom() {
        dealerDangNhap();
        when(lichHenRepository.findLichCuaDealer(7, 2)).thenReturn(List.of(
                lichHen(28, TrangThaiLichHen.CHO_XAC_NHAN, LocalDateTime.now().plusDays(3))));

        List<DealerAppointmentListDTO> ketQua = appointmentService.getDealerAppointments(MA_TK_DEALER);

        assertEquals(1, ketQua.size());
        verify(lichHenRepository).findLichCuaDealer(7, 2);
    }

    @Test
    void getDealerAppointments_chuaGanShowroom_tra403() {
        when(nhanVienRepository.findByTaiKhoan_MaTaiKhoan(MA_TK_DEALER)).thenReturn(null);

        assertLoi(HttpStatus.FORBIDDEN, "Tài khoản chưa được gán vào showroom nào",
                () -> appointmentService.getDealerAppointments(MA_TK_DEALER));
    }

    @Test
    void getDealerAppointmentDetail_lichCuaDealerKhac_tra403() {
        dealerDangNhap();
        NhanVien dealerKhac = new NhanVien();
        dealerKhac.setMaNV(3);
        LichHen lh = lichHen(20, TrangThaiLichHen.CHO_XAC_NHAN, LocalDateTime.now().plusDays(3));
        lh.setNhanVien(dealerKhac);
        coLich(lh);

        assertLoi(HttpStatus.FORBIDDEN, "Lịch hẹn không thuộc phạm vi của bạn",
                () -> appointmentService.getDealerAppointmentDetail(20, MA_TK_DEALER));
    }

    @Test
    void getDealerAppointmentDetail_lichChuaAiNhanCungShowroom_xemDuoc() {
        dealerDangNhap();
        coLich(lichHen(28, TrangThaiLichHen.CHO_XAC_NHAN, LocalDateTime.now().plusDays(3)));

        AppointmentDetailDTO ketQua = appointmentService.getDealerAppointmentDetail(28, MA_TK_DEALER);

        assertEquals("LH-0028", ketQua.maYeuCau());
        assertNull(ketQua.tenDealer());
    }

    // ---------------- UC019: xác nhận / từ chối ----------------

    @Test
    void confirmAppointment_lichChoXacNhan_ghiDealerVaChuyenDaXacNhan() {
        dealerDangNhap();
        LichHen lh = lichHen(28, TrangThaiLichHen.CHO_XAC_NHAN, LocalDateTime.now().plusDays(3));
        coLich(lh);

        AppointmentDetailDTO ketQua = appointmentService.confirmAppointment(28, MA_TK_DEALER);

        assertEquals(TrangThaiLichHen.DA_XAC_NHAN, lh.getTrangThaiLichHen());
        assertSame(dealer, lh.getNhanVien());
        assertEquals(Integer.valueOf(7), ketQua.maDealer());
        verify(lichHenRepository).save(lh);
        verify(thongBaoService).thongBaoXacNhanLichHen(lh, dealer);
    }

    @Test
    void confirmAppointment_lichDaXuLy_tra400() {
        dealerDangNhap();
        LichHen lh = lichHen(28, TrangThaiLichHen.DA_XAC_NHAN, LocalDateTime.now().plusDays(3));
        lh.setNhanVien(dealer);
        coLich(lh);

        assertLoi(HttpStatus.BAD_REQUEST, "Lịch hẹn đã được xử lý",
                () -> appointmentService.confirmAppointment(28, MA_TK_DEALER));
        verify(lichHenRepository, never()).save(any());
        verifyNoInteractions(thongBaoService);
    }

    @Test
    void rejectAppointment_coLyDo_chuyenTuChoiVaLuuLyDo() {
        dealerDangNhap();
        LichHen lh = lichHen(28, TrangThaiLichHen.CHO_XAC_NHAN, LocalDateTime.now().plusDays(3));
        coLich(lh);

        appointmentService.rejectAppointment(28, new RejectAppointmentRequest("  Showroom bận lịch  "), MA_TK_DEALER);

        assertEquals(TrangThaiLichHen.TU_CHOI, lh.getTrangThaiLichHen());
        assertEquals("Showroom bận lịch", lh.getLyDoTuChoi());
        assertSame(dealer, lh.getNhanVien());
        verify(lichHenRepository).save(lh);
        verify(thongBaoService).thongBaoTuChoiLichHen(lh, "Showroom bận lịch");
    }

    @Test
    void rejectAppointment_lyDoChiCoKhoangTrang_tra400() {
        dealerDangNhap();
        coLich(lichHen(28, TrangThaiLichHen.CHO_XAC_NHAN, LocalDateTime.now().plusDays(3)));

        assertLoi(HttpStatus.BAD_REQUEST, "Vui lòng nhập lý do từ chối",
                () -> appointmentService.rejectAppointment(28, new RejectAppointmentRequest("   "), MA_TK_DEALER));
        verify(lichHenRepository, never()).save(any());
    }

    @Test
    void rejectAppointment_lichDaXuLy_tra400() {
        dealerDangNhap();
        LichHen lh = lichHen(28, TrangThaiLichHen.TU_CHOI, LocalDateTime.now().plusDays(3));
        lh.setNhanVien(dealer);
        coLich(lh);

        assertLoi(HttpStatus.BAD_REQUEST, "Lịch hẹn đã được xử lý",
                () -> appointmentService.rejectAppointment(28, new RejectAppointmentRequest("Bận"), MA_TK_DEALER));
        verify(lichHenRepository, never()).save(any());
    }

    // ---------------- UC020: khách hàng của Dealer ----------------

    @Test
    void getDealerCustomers_haiLichCungEmail_khongLapVaKhachVangLai() {
        dealerDangNhap();
        LichHen lan1 = lichHen(28, TrangThaiLichHen.CHO_XAC_NHAN, LocalDateTime.now().plusDays(3));
        LichHen lan2 = lichHen(33, TrangThaiLichHen.DA_XAC_NHAN, LocalDateTime.now().plusDays(1));
        LichHen khachKhac = lichHen(5, TrangThaiLichHen.TU_CHOI, LocalDateTime.now().minusDays(20));
        khachKhac.setEmailLienHe("huy@example.com");
        KhachHang coTaiKhoan = new KhachHang();
        coTaiKhoan.setTaiKhoan(khach);
        khachKhac.setKhachHang(coTaiKhoan);
        when(lichHenRepository.findLichCuaDealer(7, 2)).thenReturn(List.of(lan1, lan2, khachKhac));

        List<DealerCustomerDTO> ketQua = appointmentService.getDealerCustomers(MA_TK_DEALER);

        assertEquals(2, ketQua.size());
        assertEquals("son@example.com", ketQua.get(0).email());
        assertNull(ketQua.get(0).maKhachHang());
        assertEquals("Khách vãng lai", ketQua.get(0).maHoSo());
        assertEquals(Integer.valueOf(MA_TK_KHACH), ketQua.get(1).maKhachHang());
        assertEquals("KH000035", ketQua.get(1).maHoSo());
    }

    @Test
    void kiemTraDealerXemKhach_khachNgoaiPhamVi_tra403() {
        dealerDangNhap();
        when(lichHenRepository.demLichCuaKhachTrongPhamViDealer(MA_TK_KHACH, 7, 2)).thenReturn(0L);

        assertLoi(HttpStatus.FORBIDDEN, "Bạn chỉ xem được hồ sơ khách hàng của mình",
                () -> appointmentService.kiemTraDealerXemKhach(MA_TK_KHACH, MA_TK_DEALER));
    }

    @Test
    void kiemTraDealerXemKhach_khachTrongPhamVi_khongLoi() {
        dealerDangNhap();
        when(lichHenRepository.demLichCuaKhachTrongPhamViDealer(MA_TK_KHACH, 7, 2)).thenReturn(1L);

        assertDoesNotThrow(() -> appointmentService.kiemTraDealerXemKhach(MA_TK_KHACH, MA_TK_DEALER));
    }

    @Test
    void getDanhSachKhachHangCuaDealer_maNvCuaDealerKhac_tra403() {
        dealerDangNhap();

        assertLoi(HttpStatus.FORBIDDEN, "Bạn chỉ xem được khách hàng của chính mình",
                () -> appointmentService.getDanhSachKhachHangCuaDealer(3, MA_TK_DEALER));
        verify(lichHenRepository, never()).getDanhSachKhachHangCuaDealer(any());
    }
}
