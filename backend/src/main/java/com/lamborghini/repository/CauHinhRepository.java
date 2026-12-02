package com.lamborghini.repository;

import com.lamborghini.entity.CauHinh;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface CauHinhRepository extends JpaRepository<CauHinh, Integer> {

    boolean existsByTaiKhoan_MaTaiKhoanAndTenCauHinh(Integer maTK, String tenCauHinh);

    boolean existsByMaChiaSe(String maChiaSe);

    List<CauHinh> getAllByTaiKhoan_MaTaiKhoan(Integer maTK);

    //Son - UC004: cấu hình theo mã chia sẻ
    Optional<CauHinh> findByMaChiaSe(String maChiaSe);

    //Xóa tất cả cấu hình của tài khoản
    void deleteByTaiKhoan_MaTaiKhoan(Integer maTaiKhoan);

    //Đếm số cấu hình của tài khoản
    long countByTaiKhoan_MaTaiKhoan(Integer maTaiKhoan);

    long countByNgayTaoGreaterThanEqualAndNgayTaoLessThan(LocalDateTime start, LocalDateTime end);

    @Query("SELECT COALESCE(SUM(c.tongGia), 0) FROM CauHinh c " +
            "WHERE c.ngayTao >= :start AND c.ngayTao < :end")
    Long sumTongGiaInRange(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT COUNT(c) FROM CauHinh c " +
            "WHERE c.ngayTao >= :start AND c.ngayTao < :end " +
            "AND c.maChiaSe IS NOT NULL AND c.maChiaSe <> ''")
    long countSharedInRange(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);
}
