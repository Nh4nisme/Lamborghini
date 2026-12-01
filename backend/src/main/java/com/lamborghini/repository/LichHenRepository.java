package com.lamborghini.repository;

import com.lamborghini.dto.lichhen.response.KhachHangLichHen;
import com.lamborghini.entity.LichHen;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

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
    
    @Query("SELECT lh FROM LichHen lh JOIN FETCH lh.showroom JOIN FETCH lh.xe WHERE lh.showroom.maShowroom = :maShowroom ORDER BY lh.thoiGianHen DESC")
    List<LichHen> findByShowroom(@Param("maShowroom") Integer maShowroom);
    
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
    
    @Query("SELECT DISTINCT lh FROM LichHen lh LEFT JOIN FETCH lh.khachHang kh LEFT JOIN FETCH kh.taiKhoan LEFT JOIN FETCH lh.xe x LEFT JOIN FETCH x.dongXe WHERE lh.showroom.maShowroom = :maShowroom ORDER BY lh.thoiGianHen DESC")
    List<LichHen> findCustomersByShowroom(@Param("maShowroom") Integer maShowroom);

    // UC035: Admin xem danh sách toàn bộ yêu cầu/lịch hẹn, có phân trang, sắp xếp theo ngày gửi
    @Query("SELECT lh FROM LichHen lh " +
            "JOIN FETCH lh.showroom s " +
            "JOIN FETCH lh.xe x " +
            "LEFT JOIN FETCH lh.nhanVien nv " +
            "LEFT JOIN FETCH nv.taiKhoan " +
            "ORDER BY lh.ngayTao DESC")
    Page<LichHen> findAllAppointmentsForAdmin(Pageable pageable);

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

}
