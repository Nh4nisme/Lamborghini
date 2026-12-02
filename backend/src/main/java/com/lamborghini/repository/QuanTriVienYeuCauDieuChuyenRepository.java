package com.lamborghini.repository;

import com.lamborghini.entity.QuanTriVienYeuCauDieuChuyen;
import com.lamborghini.entity.QuanTriVienYeuCauDieuChuyenId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

//Son: Repository này do s0nwchef tạo mới (commit 90ee7c6) - UC037
public interface QuanTriVienYeuCauDieuChuyenRepository extends JpaRepository<QuanTriVienYeuCauDieuChuyen, QuanTriVienYeuCauDieuChuyenId> {

    // UC036: các lần admin xử lý của một yêu cầu điều chuyển (kèm tên admin)
    //Son - UC036
    @Query("SELECT q FROM QuanTriVienYeuCauDieuChuyen q " +
            "JOIN FETCH q.quanTriVien qt JOIN FETCH qt.taiKhoan " +
            "WHERE q.yeuCauDieuChuyen.maYeuCauDieuChuyen = :maYeuCau " +
            "ORDER BY q.ngayDieuChuyen DESC")
    List<QuanTriVienYeuCauDieuChuyen> findTheoYeuCau(@Param("maYeuCau") Integer maYeuCau);
}
