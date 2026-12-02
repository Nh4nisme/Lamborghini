package com.lamborghini.repository;

import com.lamborghini.entity.ChiTietCauHinh;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ChiTietCauHinhRepository extends JpaRepository<ChiTietCauHinh, Integer> {

    //Son - UC028: đếm cấu hình dùng xe
    long countByXe_MaXe(Integer maXe);

    //Son - UC029
    @Query(value = "SELECT COUNT(*) FROM chi_tiet_cau_hinh WHERE JSON_CONTAINS(ma_tuy_chon, CAST(:ma AS CHAR))", nativeQuery = true)
    long demSoCauHinhDungTuyChon(@Param("ma") Integer maTuyChon);

    //Son - UC029: lấy cột ma_tuy_chon (mảng JSON) của mọi bản cấu hình, để đếm một lần cho cả danh sách thay vì 1 truy vấn/tùy chọn
    @Query("SELECT c.maTuyChon FROM ChiTietCauHinh c")
    List<String> findAllMaTuyChon();
}
