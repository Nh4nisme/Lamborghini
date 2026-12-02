package com.lamborghini.repository;

import com.lamborghini.entity.YeuCauDieuChuyen;
import com.lamborghini.enums.TrangThaiYeuCauDieuChuyen;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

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
}
