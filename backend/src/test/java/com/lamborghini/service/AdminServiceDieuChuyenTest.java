package com.lamborghini.service;

import com.lamborghini.dto.admin.lichhen.request.DieuChuyenRequest;
import com.lamborghini.dto.admin.lichhen.response.AdminAppointmentDetailResponse;
import com.lamborghini.entity.*;
import com.lamborghini.enums.LoaiLichHen;
import com.lamborghini.enums.TrangThaiLichHen;
import com.lamborghini.enums.TrangThaiYeuCauDieuChuyen;
import com.lamborghini.enums.VaiTro;
import com.lamborghini.exception.NotFoundException;
import com.lamborghini.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.function.Executable;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import com.lamborghini.exception.AppException;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

// UC037: admin điều chuyển yêu cầu sang Dealer khác (s0nwchef)
@ExtendWith(MockitoExtension.class)
class AdminServiceDieuChuyenTest {

    private static final int MA_LICH = 20;
    private static final int MA_TK_ADMIN = 33;
    private static final String LY_DO = "Cân đối lịch tư vấn tại showroom";

    @Mock
    private LichHenRepository lichHenRepository;
    @Mock
    private NhanVienRepository nhanVienRepository;
    @Mock
    private QuanTriVienRepository quanTriVienRepository;
    @Mock
    private YeuCauDieuChuyenRepository yeuCauDieuChuyenRepository;
    @Mock
    private QuanTriVienYeuCauDieuChuyenRepository quanTriVienYeuCauDieuChuyenRepository;
    @Mock
    private ThongBaoService thongBaoService;
    // dùng cho test phạm vi showroom (giai đoạn 4)
    @Mock
    private TaiKhoanRepository taiKhoanRepository;
    @Mock
    private ShowroomRepository showroomRepository;

    @InjectMocks
    private AdminService adminService;

    private Showroom showroomHcm;
    private NhanVien dealerCu;
    private NhanVien dealerMoi;
    private LichHen lichHen;

    @BeforeEach
    void setUp() {
        showroomHcm = showroom(2);
        dealerCu = dealer(4, "Ngô Thanh Mai", showroomHcm);
        dealerMoi = dealer(3, "Phan Đức Thịnh", showroomHcm);

        Xe xe = new Xe();
        xe.setMaXe(2);
        xe.setTenPhienBan("Temerario");

        lichHen = new LichHen();
        lichHen.setMaLichHen(MA_LICH);
        lichHen.setLoaiLichHen(LoaiLichHen.LAI_THU);
        lichHen.setTrangThaiLichHen(TrangThaiLichHen.CHO_XAC_NHAN);
        lichHen.setThoiGianHen(LocalDateTime.now().plusDays(3));
        lichHen.setShowroom(showroomHcm);
        lichHen.setXe(xe);
        lichHen.setNhanVien(dealerCu);
    }

    // ---------------- dữ liệu mẫu ----------------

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

        NhanVien nv = new NhanVien();
        nv.setMaNV(maNv);
        nv.setTaiKhoan(tk);
        nv.setShowroom(showroom);
        return nv;
    }

    private void coLichVaDealerMoi() {
        when(lichHenRepository.findByIdWithDetails(MA_LICH)).thenReturn(lichHen);
        when(nhanVienRepository.findById(dealerMoi.getMaNV())).thenReturn(Optional.of(dealerMoi));
    }

    private void khongCoYeuCauChoXuLy() {
        when(yeuCauDieuChuyenRepository.findFirstByLichHen_MaLichHenAndTrangThai(MA_LICH, TrangThaiYeuCauDieuChuyen.CHO_XU_LY))
                .thenReturn(Optional.empty());
    }

    private void khongDuocGhiGi() {
        verify(lichHenRepository, never()).save(any());
        verify(yeuCauDieuChuyenRepository, never()).save(any());
        verify(quanTriVienYeuCauDieuChuyenRepository, never()).save(any());
        verifyNoInteractions(thongBaoService);
    }

    private static void assertLoi(HttpStatus status, String thongDiep, Executable goi) {
        AppException ex = assertThrows(AppException.class, goi);
        assertEquals(status, ex.getStatus());
        assertEquals(thongDiep, ex.getMessage());
    }

    // ---------------- thành công ----------------

    @Test
    void dieuChuyen_hopLeVaAdminCoTrongQuanTriVien_doiDealerGhiLichSuVaNhatKy() {
        coLichVaDealerMoi();
        khongCoYeuCauChoXuLy();
        QuanTriVien admin = new QuanTriVien();
        admin.setMaQT(5);
        when(quanTriVienRepository.findByTaiKhoan_MaTaiKhoan(MA_TK_ADMIN)).thenReturn(Optional.of(admin));
        when(yeuCauDieuChuyenRepository.save(any(YeuCauDieuChuyen.class))).thenAnswer(inv -> {
            YeuCauDieuChuyen yc = inv.getArgument(0);
            yc.setMaYeuCauDieuChuyen(9);
            return yc;
        });

        AdminAppointmentDetailResponse ketQua = adminService.dieuChuyen(MA_LICH, new DieuChuyenRequest(3, "  " + LY_DO + "  "), MA_TK_ADMIN);

        // Dealer mới nhận lịch
        assertSame(dealerMoi, lichHen.getNhanVien());
        assertEquals(Integer.valueOf(3), ketQua.dealerHienTai().maNV());
        verify(lichHenRepository).save(lichHen);

        // Lịch sử điều chuyển: Dealer cũ -> Dealer mới, đã điều chuyển, lý do đã trim
        ArgumentCaptor<YeuCauDieuChuyen> yeuCau = ArgumentCaptor.forClass(YeuCauDieuChuyen.class);
        verify(yeuCauDieuChuyenRepository).save(yeuCau.capture());
        assertSame(dealerCu, yeuCau.getValue().getNhanVienTuChoi());
        assertSame(dealerMoi, yeuCau.getValue().getNhanVienThayThe());
        assertEquals(TrangThaiYeuCauDieuChuyen.DA_DIEU_CHUYEN, yeuCau.getValue().getTrangThai());
        assertEquals(LY_DO, yeuCau.getValue().getNoiDungDieuChuyen());

        // Nhật ký admin dùng khóa kép (maQT, maYeuCauDieuChuyen)
        ArgumentCaptor<QuanTriVienYeuCauDieuChuyen> nhatKy = ArgumentCaptor.forClass(QuanTriVienYeuCauDieuChuyen.class);
        verify(quanTriVienYeuCauDieuChuyenRepository).save(nhatKy.capture());
        assertEquals(Integer.valueOf(5), nhatKy.getValue().getId().getMaQT());
        assertEquals(Integer.valueOf(9), nhatKy.getValue().getId().getMaYeuCauDieuChuyen());
        assertEquals(LY_DO, nhatKy.getValue().getLyDo());

        verify(thongBaoService).thongBaoDieuChuyenDealerMoi(lichHen, dealerMoi);
    }

    @Test
    void dieuChuyen_adminKhongCoTrongQuanTriVien_vanDieuChuyenNhungKhongGhiNhatKy() {
        coLichVaDealerMoi();
        khongCoYeuCauChoXuLy();
        when(quanTriVienRepository.findByTaiKhoan_MaTaiKhoan(MA_TK_ADMIN)).thenReturn(Optional.empty());
        when(yeuCauDieuChuyenRepository.save(any(YeuCauDieuChuyen.class))).thenAnswer(inv -> inv.getArgument(0));

        adminService.dieuChuyen(MA_LICH, new DieuChuyenRequest(3, LY_DO), MA_TK_ADMIN);

        assertSame(dealerMoi, lichHen.getNhanVien());
        verify(yeuCauDieuChuyenRepository).save(any(YeuCauDieuChuyen.class));
        verify(quanTriVienYeuCauDieuChuyenRepository, never()).save(any());
        verify(thongBaoService).thongBaoDieuChuyenDealerMoi(lichHen, dealerMoi);
    }

    @Test
    void dieuChuyen_lichChuaCoDealer_chiGanDealerKhongGhiLichSu() {
        lichHen.setNhanVien(null);
        coLichVaDealerMoi();
        khongCoYeuCauChoXuLy();
        when(quanTriVienRepository.findByTaiKhoan_MaTaiKhoan(MA_TK_ADMIN)).thenReturn(Optional.empty());

        adminService.dieuChuyen(MA_LICH, new DieuChuyenRequest(3, LY_DO), MA_TK_ADMIN);

        assertSame(dealerMoi, lichHen.getNhanVien());
        verify(lichHenRepository).save(lichHen);
        verify(yeuCauDieuChuyenRepository, never()).save(any());
        verify(quanTriVienYeuCauDieuChuyenRepository, never()).save(any());
    }

    // ---------------- dữ liệu gửi lên sai ----------------

    @Test
    void dieuChuyen_khongChonDealer_tra400() {
        assertLoi(HttpStatus.BAD_REQUEST, "Vui lòng chọn Dealer nhận yêu cầu",
                () -> adminService.dieuChuyen(MA_LICH, new DieuChuyenRequest(null, LY_DO), MA_TK_ADMIN));
        verifyNoInteractions(lichHenRepository);
        khongDuocGhiGi();
    }

    @Test
    void dieuChuyen_lyDoRong_tra400() {
        assertLoi(HttpStatus.BAD_REQUEST, "Lý do điều chuyển không được để trống",
                () -> adminService.dieuChuyen(MA_LICH, new DieuChuyenRequest(3, "   "), MA_TK_ADMIN));
        verifyNoInteractions(lichHenRepository);
        khongDuocGhiGi();
    }

    @Test
    void dieuChuyen_lyDoQua500KyTu_tra400() {
        assertLoi(HttpStatus.BAD_REQUEST, "Lý do điều chuyển tối đa 500 ký tự",
                () -> adminService.dieuChuyen(MA_LICH, new DieuChuyenRequest(3, "a".repeat(501)), MA_TK_ADMIN));
        verifyNoInteractions(lichHenRepository);
        khongDuocGhiGi();
    }

    // ---------------- quy tắc nghiệp vụ ----------------

    @Test
    void dieuChuyen_lichDaHoanThanh_tra400() {
        lichHen.setTrangThaiLichHen(TrangThaiLichHen.HOAN_THANH);
        when(lichHenRepository.findByIdWithDetails(MA_LICH)).thenReturn(lichHen);

        assertLoi(HttpStatus.BAD_REQUEST, "Chỉ có thể điều chuyển yêu cầu đang chờ xác nhận hoặc đã xác nhận",
                () -> adminService.dieuChuyen(MA_LICH, new DieuChuyenRequest(3, LY_DO), MA_TK_ADMIN));
        khongDuocGhiGi();
    }

    @Test
    void dieuChuyen_dealerMoiKhongTonTai_tra404() {
        when(lichHenRepository.findByIdWithDetails(MA_LICH)).thenReturn(lichHen);
        when(nhanVienRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(NotFoundException.class,
                () -> adminService.dieuChuyen(MA_LICH, new DieuChuyenRequest(99, LY_DO), MA_TK_ADMIN));
        khongDuocGhiGi();
    }

    @Test
    void dieuChuyen_dealerMoiTrungDealerHienTai_tra400() {
        when(lichHenRepository.findByIdWithDetails(MA_LICH)).thenReturn(lichHen);
        when(nhanVienRepository.findById(4)).thenReturn(Optional.of(dealerCu));

        assertLoi(HttpStatus.BAD_REQUEST, "Yêu cầu đang do Dealer này xử lý",
                () -> adminService.dieuChuyen(MA_LICH, new DieuChuyenRequest(4, LY_DO), MA_TK_ADMIN));
        khongDuocGhiGi();
    }

    @Test
    void dieuChuyen_dealerMoiKhacShowroom_tra400() {
        NhanVien dealerHaNoi = dealer(1, "Đặng Hoàng Nam", showroom(1));
        when(lichHenRepository.findByIdWithDetails(MA_LICH)).thenReturn(lichHen);
        when(nhanVienRepository.findById(1)).thenReturn(Optional.of(dealerHaNoi));

        assertLoi(HttpStatus.BAD_REQUEST, "Dealer mới phải thuộc cùng showroom với yêu cầu",
                () -> adminService.dieuChuyen(MA_LICH, new DieuChuyenRequest(1, LY_DO), MA_TK_ADMIN));
        khongDuocGhiGi();
    }

    @Test
    void dieuChuyen_dealerMoiLaNguoiDaXinDieuChuyen_tra400() {
        // Dealer 3 từng xin điều chuyển lịch này (yêu cầu CHO_XU_LY), admin lại chọn đúng Dealer 3
        lichHen.setNhanVien(null);
        YeuCauDieuChuyen yeuCauCho = new YeuCauDieuChuyen();
        yeuCauCho.setNhanVienTuChoi(dealerMoi);
        coLichVaDealerMoi();
        when(quanTriVienRepository.findByTaiKhoan_MaTaiKhoan(MA_TK_ADMIN)).thenReturn(Optional.empty());
        when(yeuCauDieuChuyenRepository.findFirstByLichHen_MaLichHenAndTrangThai(MA_LICH, TrangThaiYeuCauDieuChuyen.CHO_XU_LY))
                .thenReturn(Optional.of(yeuCauCho));

        assertLoi(HttpStatus.BAD_REQUEST, "Dealer mới phải khác Dealer đã xin điều chuyển yêu cầu này",
                () -> adminService.dieuChuyen(MA_LICH, new DieuChuyenRequest(3, LY_DO), MA_TK_ADMIN));
        khongDuocGhiGi();
    }

    @Test
    void dieuChuyen_lichKhongTonTai_tra404() {
        when(lichHenRepository.findByIdWithDetails(999)).thenReturn(null);

        assertThrows(NotFoundException.class,
                () -> adminService.dieuChuyen(999, new DieuChuyenRequest(3, LY_DO), MA_TK_ADMIN));
        verifyNoInteractions(nhanVienRepository);
        khongDuocGhiGi();
    }

    // ---------------- Giai đoạn 4: hành vi đúng cần có, code hiện tại chưa làm ----------------
    // SecurityConfig mở /api/admin/appointments/** cho ADMIN_QUAN_LY_SHOWROOM, getChiTietYeuCau đã kiểm tra phạm vi
    // showroom, nhưng dieuChuyen thì chưa: admin showroom A vẫn điều chuyển được lịch của showroom B (IDOR).

    @Test
    @Disabled("Chờ sửa code: AdminService.dieuChuyen kiểm tra phạm vi showroom của ADMIN_QUAN_LY_SHOWROOM, trả 403 (hiện vẫn điều chuyển được)")
    void dieuChuyen_adminShowroomKhacShowroomCuaLich_tra403() {
        int maTKAdminShowroom = 34;
        TaiKhoan adminShowroom = new TaiKhoan();
        adminShowroom.setMaTaiKhoan(maTKAdminShowroom);
        adminShowroom.setVaiTro(VaiTro.ADMIN_QUAN_LY_SHOWROOM);
        // lenient: thứ tự gọi các repository có thể khác tùy cách sửa code
        lenient().when(lichHenRepository.findByIdWithDetails(MA_LICH)).thenReturn(lichHen);
        lenient().when(nhanVienRepository.findById(3)).thenReturn(Optional.of(dealerMoi));
        lenient().when(taiKhoanRepository.findByMaTaiKhoan(maTKAdminShowroom)).thenReturn(adminShowroom);
        lenient().when(showroomRepository.kiemTraQuyenTruyCapShowroomCuaAdmin(2, maTKAdminShowroom)).thenReturn(0);
        lenient().when(quanTriVienRepository.findByTaiKhoan_MaTaiKhoan(maTKAdminShowroom)).thenReturn(Optional.empty());
        lenient().when(yeuCauDieuChuyenRepository.findFirstByLichHen_MaLichHenAndTrangThai(MA_LICH, TrangThaiYeuCauDieuChuyen.CHO_XU_LY))
                .thenReturn(Optional.empty());

        AppException ex = assertThrows(AppException.class,
                () -> adminService.dieuChuyen(MA_LICH, new DieuChuyenRequest(3, LY_DO), maTKAdminShowroom));

        assertEquals(HttpStatus.FORBIDDEN, ex.getStatus());
        khongDuocGhiGi();
    }
}
