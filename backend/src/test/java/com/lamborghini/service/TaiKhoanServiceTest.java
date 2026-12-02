package com.lamborghini.service;

import com.lamborghini.dto.profile.request.UpdateProfileRequest;
import com.lamborghini.dto.profile.response.DealerProfileResponse;
import com.lamborghini.dto.taikhoan.reponse.TaiKhoanResponse;
import com.lamborghini.entity.NhanVien;
import com.lamborghini.entity.Showroom;
import com.lamborghini.entity.TaiKhoan;
import com.lamborghini.enums.VaiTro;
import com.lamborghini.repository.LichHenRepository;
import com.lamborghini.repository.NhanVienRepository;
import com.lamborghini.repository.TaiKhoanRepository;
import com.lamborghini.service.authentication.TaiKhoanService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.function.Executable;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import com.lamborghini.exception.AppException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

// UC013 hồ sơ khách, UC021 hồ sơ Dealer, UC020 Dealer xem hồ sơ khách (s0nwchef)
@ExtendWith(MockitoExtension.class)
class TaiKhoanServiceTest {

    @Mock
    private TaiKhoanRepository taiKhoanRepository;
    @Mock
    private NhanVienRepository nhanVienRepository;
    @Mock
    private LichHenRepository lichHenRepository;

    @InjectMocks
    private TaiKhoanService taiKhoanService;

    private static TaiKhoan taiKhoan(int ma, VaiTro vaiTro) {
        TaiKhoan tk = new TaiKhoan();
        tk.setMaTaiKhoan(ma);
        tk.setHoTen("Tên cũ");
        tk.setEmail("tk" + ma + "@example.com");
        tk.setSdt("0900000000");
        tk.setVaiTro(vaiTro);
        return tk;
    }

    private static void assertLoi(HttpStatus status, String thongDiep, Executable goi) {
        AppException ex = assertThrows(AppException.class, goi);
        assertEquals(status, ex.getStatus());
        assertEquals(thongDiep, ex.getMessage());
    }

    // ---------------- UC013 / UC021: tự sửa hồ sơ ----------------

    @Test
    void updateProfileCuaToi_khachHang_capNhatHoTenVaSdt() {
        TaiKhoan khach = taiKhoan(35, VaiTro.CUSTOMER);
        when(taiKhoanRepository.findById(35)).thenReturn(Optional.of(khach));
        when(taiKhoanRepository.findByMaTaiKhoanAndVaiTro(35, VaiTro.CUSTOMER)).thenReturn(Optional.of(khach));

        TaiKhoanResponse ketQua = taiKhoanService.updateProfileCuaToi(35, new UpdateProfileRequest("  Nguyễn Sơn  ", " 0911372189 "));

        assertEquals("Nguyễn Sơn", ketQua.hoTen());
        assertEquals("0911372189", khach.getSdt());
        verify(taiKhoanRepository).save(khach);
        verify(taiKhoanRepository, never()).findByMaTaiKhoanAndVaiTro(35, VaiTro.DEALER);
        // lịch hẹn của khách nhận họ tên, SĐT mới
        verify(lichHenRepository).capNhatLienHeTheoTaiKhoan(35, "Nguyễn Sơn", "0911372189");
    }

    @Test
    void updateProfileCuaToi_dealer_diVaoNhanhDealer() {
        TaiKhoan dealer = taiKhoan(22, VaiTro.DEALER);
        when(taiKhoanRepository.findById(22)).thenReturn(Optional.of(dealer));
        when(taiKhoanRepository.findByMaTaiKhoanAndVaiTro(22, VaiTro.DEALER)).thenReturn(Optional.of(dealer));

        taiKhoanService.updateProfileCuaToi(22, new UpdateProfileRequest("Dealer Test", null));

        assertEquals("Dealer Test", dealer.getHoTen());
        verify(taiKhoanRepository).save(dealer);
        verify(taiKhoanRepository, never()).findByMaTaiKhoanAndVaiTro(22, VaiTro.CUSTOMER);
        verify(lichHenRepository, never()).capNhatLienHeTheoTaiKhoan(any(), any(), any());
    }

    @Test
    void updateProfileCuaToi_superAdmin_tra403() {
        when(taiKhoanRepository.findById(33)).thenReturn(Optional.of(taiKhoan(33, VaiTro.SUPER_ADMIN)));

        assertLoi(HttpStatus.FORBIDDEN, "Tài khoản này không sửa hồ sơ tại đây",
                () -> taiKhoanService.updateProfileCuaToi(33, new UpdateProfileRequest("Admin", null)));
        verify(taiKhoanRepository, never()).save(any());
    }

    @Test
    void updateProfileCuaToi_taiKhoanKhongTonTai_tra401() {
        when(taiKhoanRepository.findById(999)).thenReturn(Optional.empty());

        assertLoi(HttpStatus.UNAUTHORIZED, "Không tìm thấy tài khoản đang đăng nhập",
                () -> taiKhoanService.updateProfileCuaToi(999, new UpdateProfileRequest("A", null)));
        verify(taiKhoanRepository, never()).save(any());
    }

    @Test
    void updateUser_truongRongHoacNull_giuNguyenGiaTriCu() {
        TaiKhoan khach = taiKhoan(35, VaiTro.CUSTOMER);
        when(taiKhoanRepository.findByMaTaiKhoanAndVaiTro(35, VaiTro.CUSTOMER)).thenReturn(Optional.of(khach));

        taiKhoanService.updateUser(35, new UpdateProfileRequest("   ", null));

        // cập nhật một phần: trường rỗng hoặc null thì không ghi đè
        assertEquals("Tên cũ", khach.getHoTen());
        assertEquals("0900000000", khach.getSdt());
        verify(taiKhoanRepository).save(khach);
        verify(lichHenRepository).capNhatLienHeTheoTaiKhoan(35, "Tên cũ", "0900000000");
    }

    // ---------------- UC021: hồ sơ Dealer ----------------

    @Test
    void getDealerProfile_dealerCoShowroom_traShowroomThat() {
        Showroom showroom = new Showroom();
        showroom.setMaShowroom(2);
        showroom.setTenShowroom("Lamborghini TP. Hồ Chí Minh");
        NhanVien nv = new NhanVien();
        nv.setMaNV(7);
        nv.setTaiKhoan(taiKhoan(22, VaiTro.DEALER));
        nv.setShowroom(showroom);
        nv.setMoTaNgan("Dealer test · TP. Hồ Chí Minh");
        when(nhanVienRepository.findByTaiKhoan_MaTaiKhoan(22)).thenReturn(nv);

        DealerProfileResponse ketQua = taiKhoanService.getDealerProfile(22);

        assertEquals(Integer.valueOf(7), ketQua.maNV());
        assertEquals("Lamborghini TP. Hồ Chí Minh", ketQua.tenShowroom());
        assertEquals("Dealer test · TP. Hồ Chí Minh", ketQua.moTaNgan());
    }

    @Test
    void getDealerProfile_chuaGanShowroom_tra403() {
        when(nhanVienRepository.findByTaiKhoan_MaTaiKhoan(22)).thenReturn(null);

        assertLoi(HttpStatus.FORBIDDEN, "Tài khoản chưa được gán vào showroom nào",
                () -> taiKhoanService.getDealerProfile(22));
    }

    // ---------------- UC020: Dealer xem hồ sơ khách ----------------

    @Test
    void getUserTheoMa_maLaCuaDealer_tra404() {
        // chỉ tìm trong vai trò CUSTOMER nên mã của Dealer không trả về
        when(taiKhoanRepository.findByMaTaiKhoanAndVaiTro(22, VaiTro.CUSTOMER)).thenReturn(Optional.empty());

        assertLoi(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản", () -> taiKhoanService.getUserTheoMa(22));
    }
}
