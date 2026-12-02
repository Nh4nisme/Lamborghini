package com.lamborghini.repository;

import com.lamborghini.entity.ChiTietCauHinh;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ChiTietCauHinhRepository extends JpaRepository<ChiTietCauHinh, Integer> {

    //Son - UC028: đếm cấu hình dùng xe
    long countByXe_MaXe(Integer maXe);

    //Son - UC029
    @Query(value = "SELECT COUNT(*) FROM chi_tiet_cau_hinh WHERE JSON_CONTAINS(ma_tuy_chon, CAST(:ma AS CHAR))", nativeQuery = true)
    long demSoCauHinhDungTuyChon(@Param("ma") Integer maTuyChon);
}
