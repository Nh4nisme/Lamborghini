package com.lamborghini.repository;

import com.lamborghini.entity.DongXe;
import com.lamborghini.enums.TrangThaiDongXe;
import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface DongXeRepository extends JpaRepository<DongXe, Integer> {

    // tìm dòng xe có trạng thái hiển thị và nổi bật true sắp xếp theo tên dòng xe
    List<DongXe> findByNoiBatTrueAndTrangThaiOrderByTenDongXeAsc(TrangThaiDongXe trangThai, Pageable pageable);


    // tìm tất cả dòng xe có trạng thái hiển thị sắp xếp theo tên dòng xe
    List<DongXe> findAllByTrangThaiOrderByTenDongXeAsc(TrangThaiDongXe trangThai);

    // tìm tất cả dòng xe có trạng thái hiển thị phục vụ riêng cho chức năng AI Assistant
    List<DongXe> findByTrangThai(TrangThaiDongXe trangThai);

    long countByTrangThai(TrangThaiDongXe trangThai);

    @Query("SELECT d.tenDongXe, COUNT(x) FROM DongXe d LEFT JOIN Xe x ON x.dongXe.maDongXe = d.maDongXe " +
            "GROUP BY d.maDongXe, d.tenDongXe ORDER BY COUNT(x) DESC")
    List<Object[]> countCarsBySeries();

}
