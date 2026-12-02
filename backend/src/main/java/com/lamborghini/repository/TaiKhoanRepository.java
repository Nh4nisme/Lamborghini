package com.lamborghini.repository;

import com.lamborghini.dto.admin.taiKhoan.response.CustomersResponseShowroom;
import com.lamborghini.dto.admin.taiKhoan.response.DealerListResponse;
import com.lamborghini.entity.TaiKhoan;
import com.lamborghini.enums.TrangThaiTaiKhoan;
import com.lamborghini.enums.VaiTro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface TaiKhoanRepository extends JpaRepository<TaiKhoan, Integer> {
    // dùng để kiểm tra xem db đã có email này chưa (check tồn tại)
    boolean existsByEmailIgnoreCase(String email);

    // tìm tài khoản theo email
    TaiKhoan findByEmailIgnoreCase(String email);

    // tìm theo mã tài khoản
    TaiKhoan findByMaTaiKhoan(Integer maTK);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query(value = "UPDATE tai_khoan t\n" +
            "SET t.sl_nhap_sai = t.sl_nhap_sai + 1\n" +
            "WHERE t.ma_tk = :id\n", nativeQuery = true)
    int tangSoLanSai(@Param("id") Integer id);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query(value = "UPDATE tai_khoan t\n" +
            "SET t.thoi_gian_mo_khoa = :den,\n" +
            "t.sl_nhap_sai = 0\n" +
            "WHERE t.ma_tk = :id\n" +
            "AND t.sl_nhap_sai >= :toiDa\n",nativeQuery = true)
    int khoaTamThoi(@Param("id") Integer id, @Param("den")LocalDateTime den,@Param("toiDa") Integer toiDa);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query(value = "UPDATE tai_khoan t\n" +
            "SET t.sl_nhap_sai = 0,\n" +
            "t.thoi_gian_mo_khoa = null\n" +
            "WHERE t.ma_tk = :id\n" +
            "\n", nativeQuery = true)
    int datLaiKhiDangNhapDung(@Param("id") Integer id);



    List<TaiKhoan> findAllByVaiTro(VaiTro vaiTro);

    Optional<TaiKhoan> findByMaTaiKhoanAndVaiTro(Integer maTaiKhoan, VaiTro vaiTro);



    // ------------------chức năng tài khoản của admin-------------------------------
    // lấy tất cả tài khoản có lịch hẹn liên quan đến showroom mà admin quản lý
    @Query(value = "SELECT\n" +
            "    CONCAT('CU-', LPAD(kh.ma_kh, 3, '0')) AS maKH,\n" +
            "    tk_kh.ho_ten AS hoTen,\n" +
            "    tk_kh.trang_thai AS trangThai,\n" +
            "    tk_kh.email AS email,\n" +
            "    GROUP_CONCAT(DISTINCT tk_nv.ho_ten ORDER BY tk_nv.ho_ten SEPARATOR ', ') AS tenDealer\n" +
            "\n" +
            "FROM showroom s\n" +
            "\n" +
            "JOIN quan_tri_vien qt ON qt.ma_qt = s.ma_qt\n" +
            "\n" +
            "JOIN lich_hen lh ON lh.ma_showroom = s.ma_showroom\n" +
            "\n" +
            "JOIN khach_hang kh ON kh.ma_kh = lh.ma_kh\n" +
            "\n" +
            "JOIN tai_khoan tk_kh ON tk_kh.ma_tk = kh.ma_tk\n" +
            "\n" +
            "LEFT JOIN nhan_vien nv ON nv.ma_nv = lh.ma_nv\n" +
            "\n" +
            "LEFT JOIN tai_khoan tk_nv ON tk_nv.ma_tk = nv.ma_tk\n" +
            "\n" +
            "WHERE qt.ma_tk = :maTK\n" +
            "\n" +
            "GROUP BY kh.ma_kh, tk_kh.ho_ten, tk_kh.trang_thai, tk_kh.email\n" +
            "\n" +
            "ORDER BY kh.ma_kh ASC;", nativeQuery = true)
    List<CustomersResponseShowroom> getAllTaiKhoanCoLichHenTaiCacShowroomDuocQuanLy(@Param("maTK") Integer maTKAdminQL);

    // lấy tất cả dealer của toàn bộ hệ thống
    @Query(value = "\tSELECT \n" +
            "\tCONCAT('DL-', LPAD(nv.ma_nv, 3, '0')) AS maNV,\n" +
            "\tt.ho_ten AS hoTen,\n" +
            "\ts.ten_showroom AS tenShowroom,\n" +
            "\tCOUNT(l.ma_lich_hen) AS lichHenPhuTrach,\n" +
            "\tt.trang_thai AS trangThai\n" +
            "\tFROM nhan_vien nv\n" +
            "\tLEFT JOIN tai_khoan t ON nv.ma_tk = t.ma_tk\n" +
            "\tLEFT JOIN showroom s ON s.ma_showroom = nv.ma_showroom\n" +
            "\tLEFT JOIN lich_hen l ON l.ma_nv = nv.ma_nv\n" +
            "\tGROUP BY nv.ma_nv\n" +
            "\tORDER BY nv.ma_nv ASC\n", nativeQuery = true)
    List<DealerListResponse> getAllTaiKhoanDealer();

    @Query(value = "\tSELECT \n" +
            "\tCONCAT('DL-', LPAD(nv.ma_nv, 3, '0')) AS maNV,\n" +
            "\tt.ho_ten AS hoTen,\n" +
            "\ts.ten_showroom AS tenShowroom,\n" +
            "\tCOUNT(l.ma_lich_hen) AS lichHenPhuTrach,\n" +
            "\tt.trang_thai AS trangThai\n" +
            "\tFROM nhan_vien nv\n" +
            "\tLEFT JOIN tai_khoan t ON nv.ma_tk = t.ma_tk\n" +
            "\tLEFT JOIN showroom s ON s.ma_showroom = nv.ma_showroom\n" +
            "\tLEFT JOIN lich_hen l ON l.ma_nv = nv.ma_nv\n" +
            "\tLEFT JOIN quan_tri_vien qt ON qt.ma_qt = s.ma_qt\n" +
            "\tWHERE qt.ma_tk = :maTK\n" +
            "\tGROUP BY nv.ma_nv\n" +
            "\tORDER BY nv.ma_nv ASC\n", nativeQuery = true)
    List<DealerListResponse> getAllDealerThuocCacShowroomDuocQuanLy(@Param("maTK") Integer maTKAdminQL);

    long countByVaiTro(VaiTro vaiTro);

    long countByVaiTroAndNgayTaoGreaterThanEqualAndNgayTaoLessThan(
            VaiTro vaiTro, LocalDateTime start, LocalDateTime end);

    long countByVaiTroIn(List<VaiTro> vaiTros);

    long countByTrangThai(TrangThaiTaiKhoan trangThai);

}
