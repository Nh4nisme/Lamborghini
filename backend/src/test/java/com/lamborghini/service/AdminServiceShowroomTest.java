package com.lamborghini.service;

import com.lamborghini.dto.admin.showroom.request.CapNhatShowroomRequest;
import com.lamborghini.dto.admin.showroom.response.ShowroomDetailResponse;
import com.lamborghini.entity.Showroom;
import com.lamborghini.entity.TaiKhoan;
import com.lamborghini.enums.TrangThaiShowroom;
import com.lamborghini.enums.VaiTro;
import com.lamborghini.exception.BadRequestException;
import com.lamborghini.exception.ForbiddenException;
import com.lamborghini.exception.NotFoundException;
import com.lamborghini.repository.LichHenRepository;
import com.lamborghini.repository.NhanVienRepository;
import com.lamborghini.repository.ShowroomRepository;
import com.lamborghini.repository.TaiKhoanRepository;
import com.lamborghini.service.AIAssistant.VectorIndexEvent;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

import java.sql.Time;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

// UC039: Cập nhật showroom (AdminService)
@ExtendWith(MockitoExtension.class)
class AdminServiceShowroomTest {

    @Mock
    private ShowroomRepository showroomRepository;
    @Mock
    private TaiKhoanRepository taiKhoanRepository;
    @Mock
    private NhanVienRepository nhanVienRepository;
    @Mock
    private LichHenRepository lichHenRepository;
    @Mock
    private ApplicationEventPublisher eventPublisher;

    @InjectMocks
    private AdminService adminService;

    private static Showroom showroomMau() {
        Showroom sr = new Showroom();
        sr.setMaShowroom(1);
        sr.setTenShowroom("Lamborghini Hà Nội");
        sr.setDiaChi("Địa chỉ cũ");
        sr.setKhuVuc("Miền Bắc");
        sr.setSoDienThoai("0243000000");
        sr.setGioMoCua(Time.valueOf("08:00:00"));
        sr.setGioDongCua(Time.valueOf("18:00:00"));
        sr.setTrangThai(TrangThaiShowroom.HOAT_DONG);
        return sr;
    }

    private static TaiKhoan taiKhoan(int id, VaiTro role) {
        TaiKhoan tk = new TaiKhoan();
        tk.setMaTaiKhoan(id);
        tk.setVaiTro(role);
        return tk;
    }

    @Test
    void capNhatShowroom_superAdmin_capNhatDayDuVaPhatEvent() {
        Showroom sr = showroomMau();
        when(showroomRepository.findById(1)).thenReturn(Optional.of(sr));
        when(taiKhoanRepository.findByMaTaiKhoan(33)).thenReturn(taiKhoan(33, VaiTro.SUPER_ADMIN));
        when(showroomRepository.save(any(Showroom.class))).thenAnswer(inv -> inv.getArgument(0));
        when(nhanVienRepository.countByShowroom_MaShowroom(1)).thenReturn(4);
        when(lichHenRepository.countByShowroom_MaShowroom(1)).thenReturn(10);

        CapNhatShowroomRequest req = new CapNhatShowroomRequest(
                "Lamborghini Hà Nội Mới", "2 Ngô Quyền", "Miền Bắc",
                "02438258888", "09:00", "19:30", "NGUNG_HOAT_DONG"
        );

        ShowroomDetailResponse res = adminService.capNhatShowroom(1, req, 33);

        assertEquals("SR-001", res.maShowroom());
        assertEquals("Lamborghini Hà Nội Mới", res.tenShowroom());
        assertEquals("2 Ngô Quyền", res.diaChi());
        assertEquals("09:00", res.gioMoCua());
        assertEquals("19:30", res.gioDongCua());
        assertEquals("NGUNG_HOAT_DONG", res.trangThai());
        verify(eventPublisher).publishEvent(any(VectorIndexEvent.class));
    }

    @Test
    void capNhatShowroom_gioDongCuaTruocGioMoCua_tra400() {
        Showroom sr = showroomMau();
        when(showroomRepository.findById(1)).thenReturn(Optional.of(sr));
        when(taiKhoanRepository.findByMaTaiKhoan(33)).thenReturn(taiKhoan(33, VaiTro.SUPER_ADMIN));

        CapNhatShowroomRequest req = new CapNhatShowroomRequest(
                "Lamborghini Hà Nội", "2 Ngô Quyền", "Miền Bắc",
                "02438258888", "18:00", "08:00", "HOAT_DONG"
        );

        assertThrows(BadRequestException.class, () -> adminService.capNhatShowroom(1, req, 33));
        verify(showroomRepository, never()).save(any());
    }

    @Test
    void capNhatShowroom_trangThaiKhongHopLe_tra400() {
        Showroom sr = showroomMau();
        when(showroomRepository.findById(1)).thenReturn(Optional.of(sr));
        when(taiKhoanRepository.findByMaTaiKhoan(33)).thenReturn(taiKhoan(33, VaiTro.SUPER_ADMIN));

        CapNhatShowroomRequest req = new CapNhatShowroomRequest(
                "Lamborghini Hà Nội", "2 Ngô Quyền", "Miền Bắc",
                "02438258888", "08:00", "18:00", "KHONG_HOP_LE"
        );

        assertThrows(BadRequestException.class, () -> adminService.capNhatShowroom(1, req, 33));
        verify(showroomRepository, never()).save(any());
    }

    @Test
    void capNhatShowroom_adminShowroomKhongQuanLy_tra403() {
        Showroom sr = showroomMau();
        when(showroomRepository.findById(1)).thenReturn(Optional.of(sr));
        when(taiKhoanRepository.findByMaTaiKhoan(34)).thenReturn(taiKhoan(34, VaiTro.ADMIN_QUAN_LY_SHOWROOM));
        when(showroomRepository.kiemTraQuyenTruyCapShowroomCuaAdmin(1, 34)).thenReturn(0);

        CapNhatShowroomRequest req = new CapNhatShowroomRequest(
                "Lamborghini Hà Nội", "2 Ngô Quyền", "Miền Bắc",
                "02438258888", "08:00", "18:00", "HOAT_DONG"
        );

        assertThrows(ForbiddenException.class, () -> adminService.capNhatShowroom(1, req, 34));
        verify(showroomRepository, never()).save(any());
    }

    @Test
    void capNhatShowroom_khongTonTai_tra404() {
        when(showroomRepository.findById(999)).thenReturn(Optional.empty());

        CapNhatShowroomRequest req = new CapNhatShowroomRequest(
                "A", "B", "C", "02438258888", "08:00", "18:00", "HOAT_DONG"
        );

        assertThrows(NotFoundException.class, () -> adminService.capNhatShowroom(999, req, 33));
    }
}
