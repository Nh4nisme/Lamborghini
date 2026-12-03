package com.lamborghini.service;

import com.lamborghini.dto.admin.lichhen.response.AdminAppointmentListResponse;
import com.lamborghini.entity.LichHen;
import com.lamborghini.entity.NhanVien;
import com.lamborghini.entity.Showroom;
import com.lamborghini.entity.TaiKhoan;
import com.lamborghini.entity.Xe;
import com.lamborghini.enums.LoaiLichHen;
import com.lamborghini.enums.TrangThaiLichHen;
import com.lamborghini.repository.LichHenRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

// UC035: Xem danh sách toàn bộ yêu cầu / lịch hẹn (AdminService)
@ExtendWith(MockitoExtension.class)
class AdminServiceAppointmentListTest {

    @Mock
    private LichHenRepository lichHenRepository;

    @InjectMocks
    private AdminService adminService;

    private static LichHen taoLichHen(int ma, String tenShowroom, NhanVien dealer) {
        Xe xe = new Xe();
        xe.setTenPhienBan("Revuelto");

        Showroom sr = new Showroom();
        sr.setTenShowroom(tenShowroom);

        LichHen lh = new LichHen();
        lh.setMaLichHen(ma);
        lh.setLoaiLichHen(LoaiLichHen.LAI_THU);
        lh.setTrangThaiLichHen(TrangThaiLichHen.CHO_XAC_NHAN);
        lh.setNgayTao(LocalDateTime.of(2026, 3, 1, 9, 0));
        lh.setThoiGianHen(LocalDateTime.of(2026, 3, 10, 14, 0));
        lh.setHoTenLienHe("Khách " + ma);
        lh.setEmailLienHe("khach" + ma + "@example.com");
        lh.setXe(xe);
        lh.setShowroom(sr);
        lh.setNhanVien(dealer);
        lh.setMoTaNgan("Tư vấn xe");
        return lh;
    }

    @Test
    void getAllAppointments_mapDungThongTinVaTrangThaiPhanCong() {
        TaiKhoan dealerTk = new TaiKhoan();
        dealerTk.setHoTen("Trần Văn Dealer");
        NhanVien dealer = new NhanVien();
        dealer.setTaiKhoan(dealerTk);

        LichHen daPhanCong = taoLichHen(1, "Lamborghini Hà Nội", dealer);
        LichHen chuaPhanCong = taoLichHen(2, "Lamborghini TP.HCM", null);

        PageRequest pageable = PageRequest.of(0, 10);
        when(lichHenRepository.findAllAppointmentsForAdmin(pageable))
                .thenReturn(new PageImpl<>(List.of(daPhanCong, chuaPhanCong), pageable, 2));

        Page<AdminAppointmentListResponse> result = adminService.getAllAppointments(0, 10);

        assertEquals(2, result.getTotalElements());
        assertEquals("LH-0001", result.getContent().get(0).maYeuCau());
        assertEquals("Trần Văn Dealer", result.getContent().get(0).tenDealer());
        assertEquals("LH-0002", result.getContent().get(1).maYeuCau());
        assertEquals("Chưa phân công", result.getContent().get(1).tenDealer());
    }

    @Test
    void getAllAppointmentsForShowroomAdmin_goiDungQueryTheoMaTaiKhoan() {
        LichHen lh = taoLichHen(5, "Lamborghini Hà Nội", null);
        PageRequest pageable = PageRequest.of(0, 5);
        when(lichHenRepository.findAllAppointmentsForShowroomAdmin(34, pageable))
                .thenReturn(new PageImpl<>(List.of(lh), pageable, 1));

        Page<AdminAppointmentListResponse> result = adminService.getAllAppointmentsForShowroomAdmin(0, 5, 34);

        assertEquals(1, result.getTotalElements());
        assertEquals("LH-0005", result.getContent().get(0).maYeuCau());
        verify(lichHenRepository).findAllAppointmentsForShowroomAdmin(34, pageable);
    }
}
