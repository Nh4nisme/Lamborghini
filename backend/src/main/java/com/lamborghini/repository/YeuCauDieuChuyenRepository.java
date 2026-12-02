package com.lamborghini.repository;

import com.lamborghini.entity.YeuCauDieuChuyen;
import com.lamborghini.enums.TrangThaiYeuCauDieuChuyen;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

//Son: Repository này do s0nwchef tạo mới (commit 49c8caa) - UC037
public interface YeuCauDieuChuyenRepository extends JpaRepository<YeuCauDieuChuyen, Integer> {

    // UC037: lịch hẹn mỗi lúc chỉ có tối đa 1 yêu cầu đang chờ xử lý
    //Son - UC037
    Optional<YeuCauDieuChuyen> findFirstByLichHen_MaLichHenAndTrangThai(Integer maLichHen, TrangThaiYeuCauDieuChuyen trangThai);

    // UC036: lịch sử điều chuyển của một lịch hẹn, mới nhất trước
    //Son - UC036
    @Query("SELECT y FROM YeuCauDieuChuyen y " +
            "LEFT JOIN FETCH y.nhanVienTuChoi nc LEFT JOIN FETCH nc.taiKhoan " +
            "LEFT JOIN FETCH y.nhanVienThayThe nt LEFT JOIN FETCH nt.taiKhoan " +
            "WHERE y.lichHen.maLichHen = :maLichHen ORDER BY y.maYeuCauDieuChuyen DESC")
    List<YeuCauDieuChuyen> findLichSuTheoLichHen(@Param("maLichHen") Integer maLichHen);

    long countByTrangThai(TrangThaiYeuCauDieuChuyen trangThai);

    long countByTrangThaiAndLichHen_Showroom_MaShowroomIn(
            TrangThaiYeuCauDieuChuyen trangThai, List<Integer> showroomIds);

    @Query("SELECT y.trangThai, COUNT(y) FROM YeuCauDieuChuyen y " +
            "WHERE y.lichHen.ngayTao >= :start AND y.lichHen.ngayTao < :end " +
            "GROUP BY y.trangThai")
    List<Object[]> countStatusesInRange(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end);

    @Query("SELECT y.trangThai, COUNT(y) FROM YeuCauDieuChuyen y " +
            "WHERE y.lichHen.ngayTao >= :start AND y.lichHen.ngayTao < :end " +
            "AND y.lichHen.showroom.maShowroom IN :showroomIds " +
            "GROUP BY y.trangThai")
    List<Object[]> countStatusesInRangeByShowrooms(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end,
            @Param("showroomIds") List<Integer> showroomIds);

    @Query("SELECT y.maYeuCauDieuChuyen, y.lichHen.maLichHen, y.lichHen.showroom.tenShowroom, " +
            "y.nhanVienTuChoi.taiKhoan.hoTen " +
            "FROM YeuCauDieuChuyen y " +
            "WHERE y.trangThai = :status " +
            "ORDER BY y.maYeuCauDieuChuyen DESC")
    List<Object[]> findPendingTransfers(
            @Param("status") TrangThaiYeuCauDieuChuyen status,
            Pageable pageable);

    @Query("SELECT y.maYeuCauDieuChuyen, y.lichHen.maLichHen, y.lichHen.showroom.tenShowroom, " +
            "y.nhanVienTuChoi.taiKhoan.hoTen " +
            "FROM YeuCauDieuChuyen y " +
            "WHERE y.trangThai = :status AND y.lichHen.showroom.maShowroom IN :showroomIds " +
            "ORDER BY y.maYeuCauDieuChuyen DESC")
    List<Object[]> findPendingTransfersByShowrooms(
            @Param("status") TrangThaiYeuCauDieuChuyen status,
            @Param("showroomIds") List<Integer> showroomIds,
            Pageable pageable);
}
