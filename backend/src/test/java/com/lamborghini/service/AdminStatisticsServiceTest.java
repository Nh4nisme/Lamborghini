package com.lamborghini.service;

import com.lamborghini.dto.admin.statistics.AccountStatisticsResponse;
import com.lamborghini.dto.admin.statistics.AppointmentStatisticsResponse;
import com.lamborghini.dto.admin.statistics.CatalogStatisticsResponse;
import com.lamborghini.dto.admin.statistics.OverviewStatisticsResponse;
import com.lamborghini.enums.TrangThaiDongXe;
import com.lamborghini.enums.TrangThaiLichHen;
import com.lamborghini.enums.TrangThaiShowroom;
import com.lamborghini.enums.TrangThaiTaiKhoan;
import com.lamborghini.enums.TrangThaiTuyChonCauHinh;
import com.lamborghini.enums.TrangThaiXe;
import com.lamborghini.enums.TrangThaiYeuCauDieuChuyen;
import com.lamborghini.enums.VaiTro;
import com.lamborghini.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import tools.jackson.databind.ObjectMapper;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

// EX09: Dashboard thống kê Admin (AdminStatisticsService)
@ExtendWith(MockitoExtension.class)
class AdminStatisticsServiceTest {

    @Mock private LichHenRepository lichHenRepo;
    @Mock private YeuCauDieuChuyenRepository dieuChuyenRepo;
    @Mock private CauHinhRepository cauHinhRepo;
    @Mock private ChiTietCauHinhRepository chiTietCauHinhRepo;
    @Mock private TaiKhoanRepository taiKhoanRepo;
    @Mock private ShowroomRepository showroomRepo;
    @Mock private NhanVienRepository nhanVienRepo;
    @Mock private XeRepository xeRepo;
    @Mock private DongXeRepository dongXeRepo;
    @Mock private TuyChonCauHinhRepository tuyChonRepo;
    @Mock private PhuTungCoBanRepository phuTungRepo;

    private AdminStatisticsService statisticsService;

    @BeforeEach
    void setUp() {
        statisticsService = new AdminStatisticsService(
                lichHenRepo, dieuChuyenRepo, cauHinhRepo, chiTietCauHinhRepo,
                taiKhoanRepo, showroomRepo, nhanVienRepo, xeRepo, dongXeRepo,
                tuyChonRepo, phuTungRepo, new ObjectMapper()
        );
    }

    @Test
    void getOverview_superAdmin_traDayDuSoLieuVa4Quy() {
        when(taiKhoanRepo.countByVaiTro(VaiTro.CUSTOMER)).thenReturn(20L);
        when(taiKhoanRepo.countByVaiTroAndNgayTaoGreaterThanEqualAndNgayTaoLessThan(any(), any(), any())).thenReturn(4L);
        when(lichHenRepo.countByNgayTaoGreaterThanEqualAndNgayTaoLessThan(any(), any())).thenReturn(15L);
        when(lichHenRepo.countByTrangThaiLichHen(TrangThaiLichHen.CHO_XAC_NHAN)).thenReturn(3L);
        when(lichHenRepo.countByTrangThaiLichHenAndThoiGianHenGreaterThanEqual(any(), any())).thenReturn(5L);
        when(showroomRepo.countByTrangThai(TrangThaiShowroom.HOAT_DONG)).thenReturn(2L);
        when(nhanVienRepo.count()).thenReturn(6L);
        when(dieuChuyenRepo.countByTrangThai(any())).thenReturn(1L);
        when(cauHinhRepo.count()).thenReturn(30L);
        when(cauHinhRepo.countByNgayTaoGreaterThanEqualAndNgayTaoLessThan(any(), any())).thenReturn(7L);
        when(xeRepo.countByTrangThai(TrangThaiXe.HIEN_THI)).thenReturn(8L);
        when(dongXeRepo.countByTrangThai(TrangThaiDongXe.HIEN_THI)).thenReturn(3L);
        when(xeRepo.count()).thenReturn(10L);
        when(lichHenRepo.countStatusesInRange(any(), any())).thenReturn(List.of(
                new Object[]{TrangThaiLichHen.CHO_XAC_NHAN, 3L},
                new Object[]{TrangThaiLichHen.DA_XAC_NHAN, 9L}
        ));

        OverviewStatisticsResponse res = statisticsService.getOverview(2, 2026, 1, "SUPER_ADMIN");

        assertEquals(2, res.quarter());
        assertEquals(2026, res.year());
        assertFalse(res.showroomScoped());
        assertEquals(20L, res.totalCustomers());
        assertEquals(30L, res.totalConfigurations());
        assertEquals(4, res.quarterlyTrend().size());
        assertEquals(3L, res.statusSummary().choXacNhan());
        assertEquals(9L, res.statusSummary().daXacNhan());
    }

    @Test
    void getOverview_adminShowroom_gioiHanTheoShowroomVaAnCauHinh() {
        when(showroomRepo.findManagedShowroomIdsByAdminMaTK(7)).thenReturn(List.of(1));
        when(lichHenRepo.countStatusesInRangeByShowrooms(any(), any(), eq(List.of(1)))).thenReturn(List.of());

        OverviewStatisticsResponse res = statisticsService.getOverview(2, 2026, 7, "ADMIN_QUAN_LY_SHOWROOM");

        assertTrue(res.showroomScoped());
        assertNull(res.totalConfigurations());
        assertNull(res.totalCars());
        verifyNoInteractions(cauHinhRepo, xeRepo, dongXeRepo);
    }

    @Test
    void getAppointments_thongKeTheoTrangThaiVaShowroom() {
        when(lichHenRepo.countStatusesInRange(any(), any())).thenReturn(List.<Object[]>of(
                new Object[]{TrangThaiLichHen.DA_XAC_NHAN, 4L}
        ));
        when(lichHenRepo.findPendingUnassigned(any(), any())).thenReturn(List.of());
        when(dieuChuyenRepo.findPendingTransfers(any(), any())).thenReturn(List.of());
        when(dieuChuyenRepo.countStatusesInRange(any(), any())).thenReturn(List.<Object[]>of(
                new Object[]{TrangThaiYeuCauDieuChuyen.DA_DIEU_CHUYEN, 2L}
        ));
        when(lichHenRepo.countByShowroomInRange(any(), any())).thenReturn(List.<Object[]>of(
                new Object[]{1, "Lamborghini Hà Nội", 6L}
        ));
        when(lichHenRepo.countConfirmedByDealerInRange(eq(TrangThaiLichHen.DA_XAC_NHAN), any(), any()))
                .thenReturn(List.of());

        AppointmentStatisticsResponse res = statisticsService.getAppointments(2, 2026, 1, "SUPER_ADMIN");

        assertEquals(4L, res.statusSummary().daXacNhan());
        assertEquals(2L, res.transferSummary().approved());
        assertEquals(1, res.byShowroom().size());
        assertEquals("Lamborghini Hà Nội", res.byShowroom().get(0).tenShowroom());
        assertEquals(6L, res.byShowroom().get(0).count());
    }

    @Test
    void getCatalog_traThongKeDanhMuc() {
        when(xeRepo.count()).thenReturn(12L);
        when(xeRepo.countByTrangThai(TrangThaiXe.HIEN_THI)).thenReturn(9L);
        when(xeRepo.countByTrangThai(TrangThaiXe.BAN_NHAP)).thenReturn(3L);
        when(dongXeRepo.countByTrangThai(TrangThaiDongXe.HIEN_THI)).thenReturn(4L);
        when(dongXeRepo.countCarsBySeries()).thenReturn(List.<Object[]>of(new Object[]{"Revuelto", 2L}));
        when(tuyChonRepo.countByTrangThai(TrangThaiTuyChonCauHinh.HIEN_THI)).thenReturn(20L);
        when(tuyChonRepo.countByTrangThai(TrangThaiTuyChonCauHinh.AN)).thenReturn(5L);
        when(phuTungRepo.count()).thenReturn(30L);
        when(showroomRepo.countByTrangThai(TrangThaiShowroom.HOAT_DONG)).thenReturn(3L);
        when(nhanVienRepo.count()).thenReturn(8L);

        CatalogStatisticsResponse res = statisticsService.getCatalog();

        assertEquals(12L, res.totalCars());
        assertEquals(9L, res.activeCars());
        assertEquals(3L, res.draftCars());
        assertEquals(1, res.carsBySeries().size());
        assertEquals("Revuelto", res.carsBySeries().get(0).tenDongXe());
    }

    @Test
    void getAccounts_traThongKeTaiKhoan() {
        when(taiKhoanRepo.count()).thenReturn(100L);
        when(taiKhoanRepo.countByVaiTro(VaiTro.CUSTOMER)).thenReturn(85L);
        when(taiKhoanRepo.countByVaiTro(VaiTro.DEALER)).thenReturn(10L);
        when(taiKhoanRepo.countByVaiTroIn(any())).thenReturn(5L);
        when(taiKhoanRepo.countByTrangThai(TrangThaiTaiKhoan.HOAT_DONG)).thenReturn(96L);
        when(taiKhoanRepo.countByTrangThai(TrangThaiTaiKhoan.BI_KHOA)).thenReturn(4L);
        when(taiKhoanRepo.countByVaiTroAndNgayTaoGreaterThanEqualAndNgayTaoLessThan(eq(VaiTro.CUSTOMER), any(), any()))
                .thenReturn(12L);

        AccountStatisticsResponse res = statisticsService.getAccounts(2, 2026);

        assertEquals(100L, res.totalAccounts());
        assertEquals(85L, res.customerCount());
        assertEquals(4L, res.lockedAccounts());
        assertEquals(12L, res.newCustomersInQuarter());
    }
}
