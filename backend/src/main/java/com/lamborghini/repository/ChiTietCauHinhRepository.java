package com.lamborghini.repository;

import com.lamborghini.entity.ChiTietCauHinh;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface ChiTietCauHinhRepository extends JpaRepository<ChiTietCauHinh, Integer> {

    //Son - UC028: đếm cấu hình dùng xe
    long countByXe_MaXe(Integer maXe);

    //Son - UC029
    @Query(value = "SELECT COUNT(*) FROM chi_tiet_cau_hinh WHERE JSON_CONTAINS(ma_tuy_chon, CAST(:ma AS CHAR))", nativeQuery = true)
    long demSoCauHinhDungTuyChon(@Param("ma") Integer maTuyChon);

    @Query("SELECT ct.xe.maXe, ct.xe.tenPhienBan, COUNT(ct), " +
            "(SELECT COUNT(lh) FROM LichHen lh WHERE lh.xe.maXe = ct.xe.maXe AND lh.ngayTao >= :start AND lh.ngayTao < :end) " +
            "FROM ChiTietCauHinh ct " +
            "WHERE ct.cauHinh.ngayTao >= :start AND ct.cauHinh.ngayTao < :end " +
            "GROUP BY ct.xe.maXe, ct.xe.tenPhienBan " +
            "ORDER BY COUNT(ct) DESC")
    List<Object[]> findTopModelsInRange(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end,
            Pageable pageable);

    @Query("SELECT ct.maTuyChon FROM ChiTietCauHinh ct " +
            "WHERE ct.cauHinh.ngayTao >= :start AND ct.cauHinh.ngayTao < :end")
    List<String> findOptionJsonInRange(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end);

    //Son - UC029: lấy cột ma_tuy_chon (mảng JSON) của mọi bản cấu hình, để đếm một lần cho cả danh sách thay vì 1 truy vấn/tùy chọn
    @Query("SELECT c.maTuyChon FROM ChiTietCauHinh c")
    List<String> findAllMaTuyChon();
}
