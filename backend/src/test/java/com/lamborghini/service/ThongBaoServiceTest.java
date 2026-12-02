package com.lamborghini.service;

import com.lamborghini.dto.global.MessageResponse;
import com.lamborghini.dto.thongbao.response.ThongBaoResponse;
import com.lamborghini.dto.thongbao.response.ThongBaoSummaryResponse;
import com.lamborghini.entity.*;
import com.lamborghini.enums.LoaiThongBao;
import com.lamborghini.enums.TrangThaiLichHen;
import com.lamborghini.exception.NotFoundException;
import com.lamborghini.repository.LichHenRepository;
import com.lamborghini.repository.TaiKhoanRepository;
import com.lamborghini.repository.ThongBaoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ThongBaoServiceTest {

    @Mock
    private ThongBaoRepository thongBaoRepository;

    @Mock
    private LichHenRepository lichHenRepository;

    @Mock
    private TaiKhoanRepository taiKhoanRepository;

    @InjectMocks
    private ThongBaoService thongBaoService;

    private TaiKhoan khachTk;
    private TaiKhoan dealerTk;
    private NhanVien dealer;
    private LichHen lichHen;

    @BeforeEach
    void setUp() {
        khachTk = new TaiKhoan();
        khachTk.setMaTaiKhoan(10);
        khachTk.setHoTen("Nguyễn Minh Anh");
        khachTk.setEmail("khach@example.com");

        KhachHang khachHang = new KhachHang();
        khachHang.setMaKhachHang(5);
        khachHang.setTaiKhoan(khachTk);

        dealerTk = new TaiKhoan();
        dealerTk.setMaTaiKhoan(20);
        dealerTk.setHoTen("Trần Văn Dealer");
        dealerTk.setEmail("dealer@example.com");

        dealer = new NhanVien();
        dealer.setMaNV(3);
        dealer.setTaiKhoan(dealerTk);

        Showroom showroom = new Showroom();
        showroom.setMaShowroom(1);
        showroom.setTenShowroom("Lamborghini Hà Nội");

        lichHen = new LichHen();
        lichHen.setMaLichHen(12);
        lichHen.setHoTenLienHe("Nguyễn Minh Anh");
        lichHen.setEmailLienHe("khach@example.com");
        lichHen.setThoiGianHen(LocalDateTime.now().plusHours(6));
        lichHen.setTrangThaiLichHen(TrangThaiLichHen.DA_XAC_NHAN);
        lichHen.setKhachHang(khachHang);
        lichHen.setNhanVien(dealer);
        lichHen.setShowroom(showroom);
        lichHen.setMoTaNgan("Trải nghiệm Revuelto");
    }

    @Test
    void taoThongBaoDangKy_LuuThongBaoChaoMung() {
        thongBaoService.taoThongBaoDangKy(khachTk);

        ArgumentCaptor<ThongBao> captor = ArgumentCaptor.forClass(ThongBao.class);
        verify(thongBaoRepository).save(captor.capture());

        ThongBao saved = captor.getValue();
        assertEquals(khachTk, saved.getTaiKhoan());
        assertEquals(LoaiThongBao.DANG_KY, saved.getLoai());
        assertFalse(saved.isDaDoc());
        assertNull(saved.getLichHen());
        assertTrue(saved.getNoiDung().contains("Nguyễn Minh Anh"));
    }

    @Test
    void thongBaoXacNhanVaTuChoiLichHen_TaoDungLoaiThongBao() {
        thongBaoService.thongBaoXacNhanLichHen(lichHen, dealer);
        thongBaoService.thongBaoTuChoiLichHen(lichHen, "Showroom bảo trì");

        ArgumentCaptor<ThongBao> captor = ArgumentCaptor.forClass(ThongBao.class);
        verify(thongBaoRepository, times(2)).save(captor.capture());

        List<ThongBao> savedList = captor.getAllValues();
        assertEquals(LoaiThongBao.TRANG_THAI_LICH_HEN, savedList.get(0).getLoai());
        assertTrue(savedList.get(0).getNoiDung().contains("LH-0012"));
        assertTrue(savedList.get(0).getNoiDung().contains("Trần Văn Dealer"));

        assertEquals(LoaiThongBao.LICH_BI_TU_CHOI, savedList.get(1).getLoai());
        assertTrue(savedList.get(1).getNoiDung().contains("Showroom bảo trì"));
    }

    @Test
    void thongBaoHuyVaDoiLichHen_GuiChoKhachVaDealer() {
        thongBaoService.thongBaoHuyLichHen(lichHen);
        thongBaoService.thongBaoDoiLichHen(lichHen);

        verify(thongBaoRepository, times(4)).save(any(ThongBao.class));
    }

    @Test
    void thongBaoDieuChuyenDealerMoi_GuiThongBaoDieuChuyen() {
        thongBaoService.thongBaoDieuChuyenDealerMoi(lichHen, dealer);

        ArgumentCaptor<ThongBao> captor = ArgumentCaptor.forClass(ThongBao.class);
        verify(thongBaoRepository).save(captor.capture());

        ThongBao saved = captor.getValue();
        assertEquals(dealerTk, saved.getTaiKhoan());
        assertEquals(LoaiThongBao.DIEU_CHUYEN, saved.getLoai());
        assertEquals(lichHen, saved.getLichHen());
        assertTrue(saved.getNoiDung().contains("LH-0012"));
    }

    @Test
    void nhacLichHenSapDienRa_GuiMotLanVaBoQuaTrung() {
        when(lichHenRepository.findLichSapDienRaDeNhac(any(), any())).thenReturn(List.of(lichHen));
        when(thongBaoRepository.existsByTaiKhoan_MaTaiKhoanAndLichHen_MaLichHenAndLoaiAndNgayTaoAfter(
                eq(10), eq(12), eq(LoaiThongBao.NHAC_LICH), any())).thenReturn(false);
        when(thongBaoRepository.existsByTaiKhoan_MaTaiKhoanAndLichHen_MaLichHenAndLoaiAndNgayTaoAfter(
                eq(20), eq(12), eq(LoaiThongBao.NHAC_LICH), any())).thenReturn(true);

        thongBaoService.nhacLichHenSapDienRa();

        ArgumentCaptor<ThongBao> captor = ArgumentCaptor.forClass(ThongBao.class);
        verify(thongBaoRepository, times(1)).save(captor.capture());
        ThongBao saved = captor.getValue();
        assertEquals(khachTk, saved.getTaiKhoan());
        assertEquals(LoaiThongBao.NHAC_LICH, saved.getLoai());
        assertTrue(saved.getNoiDung().contains("LH-0012"));
    }

    @Test
    void danhDauDaDocVaTongHop_HoatDongDung() {
        ThongBao tb = new ThongBao(1, khachTk, LoaiThongBao.DANG_KY, "Chào mừng", false, LocalDateTime.now(), null);
        when(thongBaoRepository.findByIdAndTaiKhoan(1, 10)).thenReturn(Optional.of(tb));
        when(thongBaoRepository.findByIdAndTaiKhoan(99, 10)).thenReturn(Optional.empty());
        when(thongBaoRepository.findAllByTaiKhoanOrderByNgayTaoDesc(10)).thenReturn(List.of(tb));
        when(thongBaoRepository.countByTaiKhoan_MaTaiKhoanAndDaDocFalse(10)).thenReturn(1L);
        when(thongBaoRepository.markAllAsReadByTaiKhoan(10)).thenReturn(1);

        ThongBaoSummaryResponse summary = thongBaoService.getThongBaoCuaToi(10);
        assertEquals(1, summary.danhSach().size());
        assertEquals(1L, summary.chuaDoc());

        ThongBaoResponse read = thongBaoService.danhDauDaDoc(1, 10);
        assertTrue(read.daDoc());

        assertThrows(NotFoundException.class, () -> thongBaoService.danhDauDaDoc(99, 10));

        MessageResponse msg = thongBaoService.danhDauTatCaDaDoc(10);
        assertTrue(msg.message().contains("1"));
    }
}
