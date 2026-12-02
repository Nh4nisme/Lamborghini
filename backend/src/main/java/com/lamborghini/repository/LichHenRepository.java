package com.lamborghini.repository;

import com.lamborghini.dto.dealer.lichhen.response.KhachHangLichHen;
import com.lamborghini.entity.LichHen;
import com.lamborghini.enums.TrangThaiLichHen;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface LichHenRepository extends JpaRepository<LichHen, Integer> {

    // Kiểm tra xem customer có lịch hẹn nào không
    boolean existsByKhachHang_MaKhachHang(Integer maKhachHang);

    // Đếm số lượng lịch hẹn của customer
    long countByKhachHang_MaKhachHang(Integer maKhachHang);

    // UC028: đếm số lịch hẹn đang gắn với xe
    long countByXe_MaXe(Integer maXe);

    // Đếm số yêu cầu thuộc showroom
    Integer countByShowroom_MaShowroom(Integer maShowroom);

    @Query("SELECT lh FROM LichHen lh WHERE lh.emailLienHe = :email ORDER BY lh.thoiGianHen DESC")
    List<LichHen> findByEmailLienHe(@Param("email") String email);

    //Son - UC012: lịch của khách theo mã tài khoản (ma_kh); lịch đặt lúc chưa đăng nhập (ma_kh rỗng) thì khớp theo email
    @Query("SELECT lh FROM LichHen lh LEFT JOIN lh.khachHang kh LEFT JOIN kh.taiKhoan tk " +
            "WHERE tk.maTaiKhoan = :maTK OR (kh IS NULL AND LOWER(lh.emailLienHe) = LOWER(:email)) " +
            "ORDER BY lh.thoiGianHen DESC")
    List<LichHen> findLichCuaKhach(@Param("maTK") Integer maTK, @Param("email") String email);

    //Son - UC013: khách sửa hồ sơ thì cập nhật họ tên, SĐT liên hệ trên các lịch gắn với tài khoản đó
    @Modifying
    @Query("UPDATE LichHen lh SET lh.hoTenLienHe = :hoTen, lh.sdtLienHe = :sdt " +
            "WHERE lh.khachHang.maKhachHang IN " +
            "(SELECT kh.maKhachHang FROM KhachHang kh WHERE kh.taiKhoan.maTaiKhoan = :maTK)")
    int capNhatLienHeTheoTaiKhoan(@Param("maTK") Integer maTK, @Param("hoTen") String hoTen, @Param("sdt") String sdt);

    
    // Lịch hẹn Dealer được thấy: do chính Dealer phụ trách, hoặc chưa ai nhận và thuộc showroom của Dealer
    @Query("SELECT lh FROM LichHen lh JOIN FETCH lh.showroom JOIN FETCH lh.xe LEFT JOIN lh.nhanVien nv " +
            "WHERE nv.maNV = :maNV OR (nv IS NULL AND lh.showroom.maShowroom = :maShowroom) " +
            "ORDER BY lh.thoiGianHen DESC")
    List<LichHen> findLichCuaDealer(@Param("maNV") Integer maNV, @Param("maShowroom") Integer maShowroom);

    @Query("SELECT lh FROM LichHen lh JOIN FETCH lh.showroom JOIN FETCH lh.xe WHERE lh.maLichHen = :id")
    LichHen findByIdWithDetails(@Param("id") Integer id);

    // Số lịch hẹn của một tài khoản khách nằm trong phạm vi Dealer (cùng phạm vi với findLichCuaDealer)
    @Query("SELECT COUNT(lh) FROM LichHen lh LEFT JOIN lh.nhanVien nv " +
            "WHERE lh.khachHang.taiKhoan.maTaiKhoan = :maTaiKhoan " +
            "AND (nv.maNV = :maNV OR (nv IS NULL AND lh.showroom.maShowroom = :maShowroom))")
    long demLichCuaKhachTrongPhamViDealer(@Param("maTaiKhoan") Integer maTaiKhoan,
                                          @Param("maNV") Integer maNV,
                                          @Param("maShowroom") Integer maShowroom);

    // UC035: Admin xem danh sách toàn bộ yêu cầu/lịch hẹn, có phân trang, sắp xếp theo ngày gửi
    @Query("SELECT lh FROM LichHen lh " +
            "JOIN FETCH lh.showroom s " +
            "JOIN FETCH lh.xe x " +
            "LEFT JOIN FETCH lh.nhanVien nv " +
            "LEFT JOIN FETCH nv.taiKhoan " +
            "ORDER BY lh.ngayTao DESC")
    Page<LichHen> findAllAppointmentsForAdmin(Pageable pageable);

    // UC035: ADMIN_QUAN_LY_SHOWROOM xem danh sách lịch hẹn thuộc showroom mình quản lý
    @Query(value = "SELECT lh.* FROM lich_hen lh " +
            "JOIN showroom s ON lh.ma_showroom = s.ma_showroom " +
            "JOIN quan_tri_vien qt ON s.ma_qt = qt.ma_qt " +
            "WHERE qt.ma_tk = :maTaiKhoan " +
            "ORDER BY lh.ngay_tao DESC", 
            countQuery = "SELECT COUNT(*) FROM lich_hen lh " +
            "JOIN showroom s ON lh.ma_showroom = s.ma_showroom " +
            "JOIN quan_tri_vien qt ON s.ma_qt = qt.ma_qt " +
            "WHERE qt.ma_tk = :maTaiKhoan",
            nativeQuery = true)
    Page<LichHen> findAllAppointmentsForShowroomAdmin(@Param("maTaiKhoan") Integer maTaiKhoan, Pageable pageable);

    // cau truy van nang cao: lien he huu tien
    @Query(value = "SELECT\n" +
            "    ds.ho_ten_lien_he,\n" +
            "    ds.email_lien_he,\n" +
            "    ds.sdt_lien_he,\n" +
            "    x.ten_phien_ban AS tenXe,\n" +
            "    ds.thoi_gian_hen\n" +
            "FROM (\n" +
            "    SELECT\n" +
            "        lh.*,\n" +
            "        ROW_NUMBER() OVER (\n" +
            "            PARTITION BY\n" +
            "                lh.ma_kh,\n" +
            "                CASE\n" +
            "                    WHEN lh.ma_kh IS NULL THEN lh.ma_lich_hen\n" +
            "                    ELSE 0\n" +
            "                END\n" +
            "            ORDER BY\n" +
            "                CASE\n" +
            "                    WHEN lh.thoi_gian_hen >= NOW() THEN 0\n" +
            "                    ELSE 1\n" +
            "                END ASC,\n" +
            "\n" +
            "                CASE\n" +
            "                    WHEN lh.thoi_gian_hen >= NOW()\n" +
            "                    THEN lh.thoi_gian_hen\n" +
            "                END ASC,\n" +
            "\n" +
            "                CASE\n" +
            "                    WHEN lh.thoi_gian_hen < NOW()\n" +
            "                    THEN lh.thoi_gian_hen\n" +
            "                END DESC,\n" +
            "\n" +
            "                lh.ma_lich_hen DESC\n" +
            "        ) AS rn\n" +
            "    FROM lich_hen lh\n" +
            "    WHERE lh.ma_nv = :maNV\n" +
            ") AS ds\n" +
            "LEFT JOIN xe x ON ds.ma_xe = x.ma_xe\n" +
            "WHERE ds.rn = 1\n" +
            "ORDER BY ds.thoi_gian_hen ASC;", nativeQuery = true)
    List<KhachHangLichHen> getDanhSachKhachHangCuaDealer(@Param("maNV") Integer maNV);

    // Lịch hẹn đã xác nhận sắp diễn ra trong khoảng [from, to] để sinh thông báo nhắc lịch
    @Query("SELECT lh FROM LichHen lh " +
            "JOIN FETCH lh.showroom " +
            "JOIN FETCH lh.xe " +
            "LEFT JOIN FETCH lh.khachHang kh " +
            "LEFT JOIN FETCH kh.taiKhoan " +
            "LEFT JOIN FETCH lh.nhanVien nv " +
            "LEFT JOIN FETCH nv.taiKhoan " +
            "WHERE lh.trangThaiLichHen = com.lamborghini.enums.TrangThaiLichHen.DA_XAC_NHAN " +
            "AND lh.thoiGianHen > :from AND lh.thoiGianHen <= :to")
    List<LichHen> findLichSapDienRaDeNhac(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    // ==================== ADMIN STATISTICS ====================

    @Query("SELECT COUNT(DISTINCT lh.khachHang.maKhachHang) FROM LichHen lh " +
            "WHERE lh.khachHang IS NOT NULL AND lh.showroom.maShowroom IN :showroomIds")
    long countDistinctCustomersByShowroomIds(@Param("showroomIds") List<Integer> showroomIds);

    @Query("SELECT COUNT(DISTINCT lh.khachHang.maKhachHang) FROM LichHen lh " +
            "WHERE lh.khachHang IS NOT NULL AND lh.showroom.maShowroom IN :showroomIds " +
            "AND lh.ngayTao >= :start AND lh.ngayTao < :end")
    long countDistinctCustomersInRangeByShowroomIds(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end,
            @Param("showroomIds") List<Integer> showroomIds);

    long countByNgayTaoGreaterThanEqualAndNgayTaoLessThan(LocalDateTime start, LocalDateTime end);

    long countByNgayTaoGreaterThanEqualAndNgayTaoLessThanAndShowroom_MaShowroomIn(
            LocalDateTime start, LocalDateTime end, List<Integer> showroomIds);

    long countByTrangThaiLichHen(TrangThaiLichHen status);

    long countByTrangThaiLichHenAndShowroom_MaShowroomIn(
            TrangThaiLichHen status, List<Integer> showroomIds);

    long countByTrangThaiLichHenAndThoiGianHenGreaterThanEqual(
            TrangThaiLichHen status, LocalDateTime now);

    long countByTrangThaiLichHenAndThoiGianHenGreaterThanEqualAndShowroom_MaShowroomIn(
            TrangThaiLichHen status, LocalDateTime now, List<Integer> showroomIds);

    @Query("SELECT lh.trangThaiLichHen, COUNT(lh) FROM LichHen lh " +
            "WHERE lh.ngayTao >= :start AND lh.ngayTao < :end " +
            "GROUP BY lh.trangThaiLichHen")
    List<Object[]> countStatusesInRange(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end);

    @Query("SELECT lh.trangThaiLichHen, COUNT(lh) FROM LichHen lh " +
            "WHERE lh.ngayTao >= :start AND lh.ngayTao < :end " +
            "AND lh.showroom.maShowroom IN :showroomIds " +
            "GROUP BY lh.trangThaiLichHen")
    List<Object[]> countStatusesInRangeByShowrooms(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end,
            @Param("showroomIds") List<Integer> showroomIds);

    @Query("SELECT lh.showroom.maShowroom, lh.showroom.tenShowroom, COUNT(lh) " +
            "FROM LichHen lh " +
            "WHERE lh.ngayTao >= :start AND lh.ngayTao < :end " +
            "GROUP BY lh.showroom.maShowroom, lh.showroom.tenShowroom " +
            "ORDER BY COUNT(lh) DESC")
    List<Object[]> countByShowroomInRange(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end);

    @Query("SELECT lh.showroom.maShowroom, lh.showroom.tenShowroom, COUNT(lh) " +
            "FROM LichHen lh " +
            "WHERE lh.ngayTao >= :start AND lh.ngayTao < :end " +
            "AND lh.showroom.maShowroom IN :showroomIds " +
            "GROUP BY lh.showroom.maShowroom, lh.showroom.tenShowroom " +
            "ORDER BY COUNT(lh) DESC")
    List<Object[]> countByShowroomInRangeFiltered(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end,
            @Param("showroomIds") List<Integer> showroomIds);

    @Query("SELECT nv.maNV, nv.taiKhoan.hoTen, nv.showroom.tenShowroom, COUNT(lh) " +
            "FROM LichHen lh JOIN lh.nhanVien nv " +
            "WHERE lh.trangThaiLichHen = :status " +
            "AND lh.ngayTao >= :start AND lh.ngayTao < :end " +
            "GROUP BY nv.maNV, nv.taiKhoan.hoTen, nv.showroom.tenShowroom " +
            "ORDER BY COUNT(lh) DESC")
    List<Object[]> countConfirmedByDealerInRange(
            @Param("status") TrangThaiLichHen status,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end);

    @Query("SELECT nv.maNV, nv.taiKhoan.hoTen, nv.showroom.tenShowroom, COUNT(lh) " +
            "FROM LichHen lh JOIN lh.nhanVien nv " +
            "WHERE lh.trangThaiLichHen = :status " +
            "AND lh.ngayTao >= :start AND lh.ngayTao < :end " +
            "AND lh.showroom.maShowroom IN :showroomIds " +
            "GROUP BY nv.maNV, nv.taiKhoan.hoTen, nv.showroom.tenShowroom " +
            "ORDER BY COUNT(lh) DESC")
    List<Object[]> countConfirmedByDealerInRangeFiltered(
            @Param("status") TrangThaiLichHen status,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end,
            @Param("showroomIds") List<Integer> showroomIds);

    @Query("SELECT lh.maLichHen, lh.hoTenLienHe, lh.xe.tenPhienBan, lh.thoiGianHen, lh.showroom.tenShowroom " +
            "FROM LichHen lh " +
            "WHERE lh.trangThaiLichHen = :status AND lh.nhanVien IS NULL " +
            "ORDER BY lh.ngayTao DESC")
    List<Object[]> findPendingUnassigned(
            @Param("status") TrangThaiLichHen status,
            Pageable pageable);

    @Query("SELECT lh.maLichHen, lh.hoTenLienHe, lh.xe.tenPhienBan, lh.thoiGianHen, lh.showroom.tenShowroom " +
            "FROM LichHen lh " +
            "WHERE lh.trangThaiLichHen = :status AND lh.nhanVien IS NULL " +
            "AND lh.showroom.maShowroom IN :showroomIds " +
            "ORDER BY lh.ngayTao DESC")
    List<Object[]> findPendingUnassignedByShowrooms(
            @Param("status") TrangThaiLichHen status,
            @Param("showroomIds") List<Integer> showroomIds,
            Pageable pageable);

    @Query("SELECT COUNT(DISTINCT lh.cauHinh.maCauHinh) FROM LichHen lh " +
            "WHERE lh.cauHinh IS NOT NULL " +
            "AND lh.cauHinh.ngayTao >= :start AND lh.cauHinh.ngayTao < :end")
    long countDistinctAttachedCauHinhInRange(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end);

}
