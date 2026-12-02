package com.lamborghini.repository;

import com.lamborghini.entity.ThongBao;
import com.lamborghini.enums.LoaiThongBao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

//Son: Repository này do s0nwchef tạo mới (commit 49c8caa)
public interface ThongBaoRepository extends JpaRepository<ThongBao, Integer> {

    @Query("SELECT tb FROM ThongBao tb LEFT JOIN FETCH tb.lichHen " +
            "WHERE tb.taiKhoan.maTaiKhoan = :maTK " +
            "ORDER BY tb.ngayTao DESC, tb.maThongBao DESC")
    List<ThongBao> findAllByTaiKhoanOrderByNgayTaoDesc(@Param("maTK") Integer maTK);

    long countByTaiKhoan_MaTaiKhoanAndDaDocFalse(Integer maTaiKhoan);

    @Query("SELECT tb FROM ThongBao tb LEFT JOIN FETCH tb.lichHen " +
            "WHERE tb.maThongBao = :id AND tb.taiKhoan.maTaiKhoan = :maTK")
    Optional<ThongBao> findByIdAndTaiKhoan(@Param("id") Integer id, @Param("maTK") Integer maTK);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE ThongBao tb SET tb.daDoc = true WHERE tb.taiKhoan.maTaiKhoan = :maTK AND tb.daDoc = false")
    int markAllAsReadByTaiKhoan(@Param("maTK") Integer maTK);

    boolean existsByTaiKhoan_MaTaiKhoanAndLichHen_MaLichHenAndLoaiAndNgayTaoAfter(
            Integer maTaiKhoan,
            Integer maLichHen,
            LoaiThongBao loai,
            LocalDateTime after
    );

    void deleteByTaiKhoan_MaTaiKhoan(Integer maTaiKhoan);
}
