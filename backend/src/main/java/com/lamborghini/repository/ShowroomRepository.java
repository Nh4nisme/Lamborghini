package com.lamborghini.repository;

import com.lamborghini.dto.admin.showroom.response.ShowroomResponse;
import com.lamborghini.dto.admin.taiKhoan.response.DealerResponseAll;
import com.lamborghini.entity.Showroom;
import com.lamborghini.enums.TrangThaiShowroom;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;


public interface ShowroomRepository extends JpaRepository<Showroom, Integer> {

    List<Showroom> findAllByTrangThaiOrderByKhuVucAsc(TrangThaiShowroom trangThai);

    //Tìm showroom theo trạng thái phục vụ riêng cho chức năng AI Assistant
    List<Showroom> findByTrangThai(TrangThaiShowroom trangThai);
    //------------ chức năng showroom của admin -----------------
// lấy tất cả showroom trong hệ thống
    @Query(value = "SELECT \n" +
            "CONCAT('SR-', LPAD(s.ma_showroom, 3, '0')) AS maShowroom,\n" +
            "s.trang_thai AS trangThai,\n" +
            "s.ten_showroom AS tenShowroom,\n" +
            "s.dia_chi AS diaChi\n" +
            "FROM showroom s", nativeQuery = true)
    List<ShowroomResponse> getAllShowroom();


    // lấy tất cả dealer của một showroom
    @Query(value = "SELECT \n" +
            "CONCAT('DL-', LPAD(nv.ma_nv, 3, '0')) AS maNV,\n" +
            "tk.ho_ten AS hoTen,\n" +
            "s.ten_showroom AS tenShowroom,\n" +
            "COUNT(lh.ma_lich_hen) AS lichHenPhuTrach,\n" +
            "tk.trang_thai AS trangThai\n" +
            "FROM nhan_vien nv\n" +
            "LEFT JOIN tai_khoan tk ON tk.ma_tk = nv.ma_tk\n" +
            "LEFT JOIN lich_hen lh ON lh.ma_nv = nv.ma_nv\n" +
            "LEFT JOIN showroom s on nv.ma_showroom = s.ma_showroom\n" +
            "WHERE s.ma_showroom = :maShowroom\n" +
            "GROUP BY nv.ma_nv\n", nativeQuery = true)
    List<DealerResponseAll> getAllDealerTheoMaShowroom(@Param("maShowroom") Integer maShowroom);
    // kiểm tra xem admin đang login có được truy cập showroom này không
    @Query(value = "SELECT EXISTS (\n" +
            "SELECT 1\n" +
            "FROM showroom s\n" +
            "JOIN quan_tri_vien qt ON qt.ma_qt = s.ma_qt\n" +
            "WHERE s.ma_showroom = :maShowroom\n" +
            "AND qt.ma_tk = :maTK\n" +
            ") ", nativeQuery = true)
    Integer kiemTraQuyenTruyCapShowroomCuaAdmin(@Param("maShowroom") Integer maShowroom, @Param("maTK") Integer maTK);
    // lấy các showroom mà admin đang login quản lý
    @Query(value = "SELECT \n" +
            "CONCAT('SR-', LPAD(s.ma_showroom, 3, '0')) AS maShowroom,\n" +
            "s.trang_thai AS trangThai,\n" +
            "s.ten_showroom AS tenShowroom,\n" +
            "s.dia_chi AS diaChi\n" +
            "FROM showroom s\n" +
            "LEFT JOIN quan_tri_vien qt ON qt.ma_qt = s.ma_qt\n" +
            "WHERE qt.ma_tk = :maTK", nativeQuery = true)
    List<ShowroomResponse> getShowroomDuocQuanLyBoiAdminDangLogin(Integer maTK);

    @Query(value = "SELECT s.ma_showroom FROM showroom s " +
            "JOIN quan_tri_vien qt ON s.ma_qt = qt.ma_qt " +
            "WHERE qt.ma_tk = :maTK", nativeQuery = true)
    List<Integer> findManagedShowroomIdsByAdminMaTK(@Param("maTK") Integer maTK);

    long countByTrangThai(TrangThaiShowroom trangThai);

    long countByTrangThaiAndMaShowroomIn(TrangThaiShowroom trangThai, List<Integer> showroomIds);
}
