package com.lamborghini.repository;

import com.lamborghini.entity.ChiTietCauHinh;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ChiTietCauHinhRepository extends JpaRepository<ChiTietCauHinh, Integer> {

    // UC028: đếm số bản cấu hình đang dùng xe này
    long countByXe_MaXe(Integer maXe);

    // UC029: đếm số bản cấu hình đã lưu có chứa tùy chọn này (ma_tuy_chon là mảng JSON dạng chuỗi, không có khóa ngoại)
    @Query(value = "SELECT COUNT(*) FROM chi_tiet_cau_hinh WHERE JSON_CONTAINS(ma_tuy_chon, CAST(:ma AS CHAR))", nativeQuery = true)
    long demSoCauHinhDungTuyChon(@Param("ma") Integer maTuyChon);
}
