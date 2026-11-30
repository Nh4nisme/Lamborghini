package com.lamborghini.repository;

import com.lamborghini.entity.YeuCauDieuChuyen;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface YeuCauDieuChuyenRepository extends JpaRepository<YeuCauDieuChuyen, Integer> {

    // UC036: lịch sử điều chuyển của một lịch hẹn, mới nhất trước
    @Query("SELECT y FROM YeuCauDieuChuyen y " +
            "LEFT JOIN FETCH y.nhanVienTuChoi nc LEFT JOIN FETCH nc.taiKhoan " +
            "LEFT JOIN FETCH y.nhanVienThayThe nt LEFT JOIN FETCH nt.taiKhoan " +
            "WHERE y.lichHen.maLichHen = :maLichHen ORDER BY y.maYeuCauDieuChuyen DESC")
    List<YeuCauDieuChuyen> findLichSuTheoLichHen(@Param("maLichHen") Integer maLichHen);
}
