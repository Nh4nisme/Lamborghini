package com.lamborghini.service;

import com.lamborghini.dto.admin.lichhen.request.DieuChuyenRequest;
import com.lamborghini.dto.admin.lichhen.request.PhanCongRequest;
import com.lamborghini.dto.admin.lichhen.response.AdminAppointmentDetailResponse;
import com.lamborghini.entity.*;
import com.lamborghini.enums.LoaiLichHen;
import com.lamborghini.enums.LoaiThongBao;
import com.lamborghini.enums.TrangThaiLichHen;
import com.lamborghini.enums.TrangThaiYeuCauDieuChuyen;
import com.lamborghini.exception.NotFoundException;
import com.lamborghini.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

/**
 * Test UC037 (điều chuyển) và phân công Dealer của Admin.
 * Các ca lỗi kiểm tra đúng mã HTTP và đảm bảo không ghi gì xuống DB.
 */
@ExtendWith(MockitoExtension.class)
class AdminServiceDieuChuyenTest {

    private static final Integer MA_LICH = 10;
    private static final Integer MA_TK_ADMIN = 100;

    @Mock private LichHenRepository lichHenRepository;
    @Mock private NhanVienRepository nhanVienRepository;
    @Mock private QuanTriVienRepository quanTriVienRepository;
    @Mock private YeuCauDieuChuyenRepository yeuCauDieuChuyenRepository;
    @Mock private QuanTriVienYeuCauDieuChuyenRepository quanTriVienYeuCauDieuChuyenRepository;
    @Mock private ThongBaoRepository thongBaoRepository;

    @InjectMocks
    private AdminService adminService;

    private Showroom showroom;
    private NhanVien dealerCu;
    private NhanVien dealerMoi;
    private LichHen lichHen;

    @BeforeEach
    void setUp() {
        showroom = taoShowroom(1);
        dealerCu = taoDealer(7, "Dealer Cũ", showroom);
        dealerMoi = taoDealer(8, "Dealer Mới", showroom);

        Xe xe = new Xe();
        xe.setMaXe(5);
        xe.setTenPhienBan("Huracan EVO");

        lichHen = new LichHen();
        lichHen.setMaLichHen(MA_LICH);
        lichHen.setLoaiLichHen(LoaiLichHen.LAI_THU);
        lichHen.setTrangThaiLichHen(TrangThaiLichHen.DA_XAC_NHAN);
        lichHen.setThoiGianHen(LocalDateTime.now().plusDays(2));
        lichHen.setShowroom(showroom);
        lichHen.setXe(xe);
        lichHen.setNhanVien(dealerCu);
    }

    private Showroom taoShowroom(int ma) {
        Showroom s = new Showroom();
        s.setMaShowroom(ma);
        s.setTenShowroom("Showroom " + ma);
        return s;
    }

    private NhanVien taoDealer(int maNv, String ten, Showroom sr) {
        TaiKhoan tk = new TaiKhoan();
        tk.setMaTaiKhoan(1000 + maNv);
        tk.setHoTen(ten);
        NhanVien nv = new NhanVien();
        nv.setMaNV(maNv);
        nv.setTaiKhoan(tk);
        nv.setShowroom(sr);
        return nv;
    }

    private void lichTonTai() {
        when(lichHenRepository.findByIdWithDetails(MA_LICH)).thenReturn(lichHen);
    }

    private void dealerMoiTonTai() {
        when(nhanVienRepository.findById(dealerMoi.getMaNV())).thenReturn(Optional.of(dealerMoi));
    }

    private ResponseStatusException loiDieuChuyen(DieuChuyenRequest req) {
        return assertThrows(ResponseStatusException.class, () -> adminService.dieuChuyen(MA_LICH, req, MA_TK_ADMIN));
    }

    private void khongGhiGi() {
        verify(lichHenRepository, never()).save(any());
        verifyNoInteractions(thongBaoRepository);
        verify(yeuCauDieuChuyenRepository, never()).save(any());
    }

    // ---------------- dieuChuyen: kiểm tra đầu vào ----------------

    @Test
    void dieuChuyen_requestNull_400() {
        assertEquals(HttpStatus.BAD_REQUEST, loiDieuChuyen(null).getStatusCode());
        khongGhiGi();
    }

    @Test
    void dieuChuyen_thieuDealerMoi_400() {
        ResponseStatusException ex = loiDieuChuyen(new DieuChuyenRequest(null, "Lý do"));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        assertEquals("Vui lòng chọn Dealer nhận yêu cầu", ex.getReason());
    }

    @Test
    void dieuChuyen_lyDoRong_400() {
        ResponseStatusException ex = loiDieuChuyen(new DieuChuyenRequest(8, "   "));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        assertEquals("Lý do điều chuyển không được để trống", ex.getReason());
        khongGhiGi();
    }

    @Test
    void dieuChuyen_lyDoDai501KyTu_400() {
        ResponseStatusException ex = loiDieuChuyen(new DieuChuyenRequest(8, "a".repeat(501)));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        assertEquals("Lý do điều chuyển tối đa 500 ký tự", ex.getReason());
    }

    @Test
    void dieuChuyen_lyDoDung500KyTu_hopLe() {
        lichTonTai();
        dealerMoiTonTai();

        assertDoesNotThrow(() -> adminService.dieuChuyen(MA_LICH, new DieuChuyenRequest(8, "a".repeat(500)), MA_TK_ADMIN));
    }

    // ---------------- dieuChuyen: kiểm tra nghiệp vụ ----------------

    @Test
    void dieuChuyen_lichKhongTonTai_404() {
        when(lichHenRepository.findByIdWithDetails(MA_LICH)).thenReturn(null);

        assertThrows(NotFoundException.class,
                () -> adminService.dieuChuyen(MA_LICH, new DieuChuyenRequest(8, "Lý do"), MA_TK_ADMIN));
        khongGhiGi();
    }

    @Test
    void dieuChuyen_lichDaHuy_400() {
        lichHen.setTrangThaiLichHen(TrangThaiLichHen.HUY);
        lichTonTai();

        ResponseStatusException ex = loiDieuChuyen(new DieuChuyenRequest(8, "Lý do"));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        khongGhiGi();
    }

    @Test
    void dieuChuyen_dealerMoiKhongTonTai_404() {
        lichTonTai();
        when(nhanVienRepository.findById(8)).thenReturn(Optional.empty());

        assertThrows(NotFoundException.class,
                () -> adminService.dieuChuyen(MA_LICH, new DieuChuyenRequest(8, "Lý do"), MA_TK_ADMIN));
        khongGhiGi();
    }

    @Test
    void dieuChuyen_dealerMoiTrungDealerCu_400() {
        lichHen.setNhanVien(dealerMoi); // lịch đang do chính Dealer này xử lý
        lichTonTai();
        dealerMoiTonTai();

        ResponseStatusException ex = loiDieuChuyen(new DieuChuyenRequest(8, "Lý do"));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        assertEquals("Yêu cầu đang do Dealer này xử lý", ex.getReason());
        khongGhiGi();
    }

    @Test
    void dieuChuyen_dealerMoiKhacShowroom_400() {
        dealerMoi.setShowroom(taoShowroom(2));
        lichTonTai();
        dealerMoiTonTai();

        ResponseStatusException ex = loiDieuChuyen(new DieuChuyenRequest(8, "Lý do"));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        assertEquals("Dealer mới phải thuộc cùng showroom với yêu cầu", ex.getReason());
        khongGhiGi();
    }

    @Test
    void dieuChuyen_dealerMoiLaNguoiDaXinDieuChuyen_400() {
        YeuCauDieuChuyen dangCho = new YeuCauDieuChuyen();
        dangCho.setNhanVienTuChoi(dealerMoi); // chính Dealer mới đã xin chuyển lịch này
        lichTonTai();
        dealerMoiTonTai();
        when(yeuCauDieuChuyenRepository.findFirstByLichHen_MaLichHenAndTrangThai(
                MA_LICH, TrangThaiYeuCauDieuChuyen.CHO_XU_LY)).thenReturn(Optional.of(dangCho));

        ResponseStatusException ex = loiDieuChuyen(new DieuChuyenRequest(8, "Lý do"));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        khongGhiGi();
    }

    // ---------------- dieuChuyen: thành công ----------------

    @Test
    void dieuChuyen_coDealerCu_ghiLichSuDoiDealerVaThongBao() {
        lichTonTai();
        dealerMoiTonTai();
        when(yeuCauDieuChuyenRepository.save(any(YeuCauDieuChuyen.class))).thenAnswer(i -> i.getArgument(0));

        AdminAppointmentDetailResponse kq =
                adminService.dieuChuyen(MA_LICH, new DieuChuyenRequest(8, "  Dealer cũ nghỉ phép  "), MA_TK_ADMIN);

        // lịch chuyển sang Dealer mới
        assertSame(dealerMoi, lichHen.getNhanVien());
        verify(lichHenRepository).save(lichHen);

        // lịch sử điều chuyển: ghi Dealer cũ, Dealer thay thế, lý do đã trim, trạng thái DA_DIEU_CHUYEN
        ArgumentCaptor<YeuCauDieuChuyen> yc = ArgumentCaptor.forClass(YeuCauDieuChuyen.class);
        verify(yeuCauDieuChuyenRepository).save(yc.capture());
        assertSame(dealerCu, yc.getValue().getNhanVienTuChoi());
        assertSame(dealerMoi, yc.getValue().getNhanVienThayThe());
        assertEquals("Dealer cũ nghỉ phép", yc.getValue().getNoiDungDieuChuyen());
        assertEquals(TrangThaiYeuCauDieuChuyen.DA_DIEU_CHUYEN, yc.getValue().getTrangThai());

        // thông báo cho Dealer mới
        ArgumentCaptor<ThongBao> tb = ArgumentCaptor.forClass(ThongBao.class);
        verify(thongBaoRepository).save(tb.capture());
        assertEquals(LoaiThongBao.DIEU_CHUYEN, tb.getValue().getLoai());
        assertSame(dealerMoi.getTaiKhoan(), tb.getValue().getTaiKhoan());
        assertFalse(tb.getValue().isDaDoc());

        // admin chưa có trong bảng quan_tri_vien thì bỏ qua nhật ký admin, không lỗi
        verifyNoInteractions(quanTriVienYeuCauDieuChuyenRepository);
        assertEquals(8, kq.dealerHienTai().maNV());
    }

    @Test
    void dieuChuyen_lichChuaCoDealer_chiGanDealer_khongGhiLichSu() {
        lichHen.setNhanVien(null);
        lichHen.setTrangThaiLichHen(TrangThaiLichHen.CHO_XAC_NHAN);
        lichTonTai();
        dealerMoiTonTai();

        adminService.dieuChuyen(MA_LICH, new DieuChuyenRequest(8, "Lý do"), MA_TK_ADMIN);

        assertSame(dealerMoi, lichHen.getNhanVien());
        verify(yeuCauDieuChuyenRepository, never()).save(any());
        verify(thongBaoRepository).save(any(ThongBao.class));
    }

    // ---------------- phanCong ----------------

    @Test
    void phanCong_thanhCong_chuyenSangDaXacNhan() {
        lichHen.setNhanVien(null);
        lichHen.setTrangThaiLichHen(TrangThaiLichHen.CHO_XAC_NHAN);
        lichTonTai();
        dealerMoiTonTai();

        adminService.phanCong(MA_LICH, new PhanCongRequest(8));

        assertSame(dealerMoi, lichHen.getNhanVien());
        assertEquals(TrangThaiLichHen.DA_XAC_NHAN, lichHen.getTrangThaiLichHen());
        verify(lichHenRepository).save(lichHen);
        verify(thongBaoRepository).save(any(ThongBao.class));
    }

    @Test
    void phanCong_thieuMaNv_400() {
        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> adminService.phanCong(MA_LICH, new PhanCongRequest(null)));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        verifyNoInteractions(lichHenRepository);
    }

    @Test
    void phanCong_lichDaCoDealer_400() {
        lichHen.setTrangThaiLichHen(TrangThaiLichHen.CHO_XAC_NHAN); // vẫn còn dealerCu
        lichTonTai();

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> adminService.phanCong(MA_LICH, new PhanCongRequest(8)));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        khongGhiGi();
    }

    @Test
    void phanCong_lichKhongConCho_400() {
        lichHen.setNhanVien(null);
        lichHen.setTrangThaiLichHen(TrangThaiLichHen.HUY);
        lichTonTai();

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> adminService.phanCong(MA_LICH, new PhanCongRequest(8)));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
    }

    @Test
    void phanCong_dealerKhongTonTai_404() {
        lichHen.setNhanVien(null);
        lichHen.setTrangThaiLichHen(TrangThaiLichHen.CHO_XAC_NHAN);
        lichTonTai();
        when(nhanVienRepository.findById(anyInt())).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> adminService.phanCong(MA_LICH, new PhanCongRequest(8)));

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }

    @Test
    void phanCong_dealerKhacShowroom_400() {
        lichHen.setNhanVien(null);
        lichHen.setTrangThaiLichHen(TrangThaiLichHen.CHO_XAC_NHAN);
        dealerMoi.setShowroom(taoShowroom(2));
        lichTonTai();
        dealerMoiTonTai();

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> adminService.phanCong(MA_LICH, new PhanCongRequest(8)));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        assertNull(lichHen.getNhanVien());
        khongGhiGi();
    }
}
