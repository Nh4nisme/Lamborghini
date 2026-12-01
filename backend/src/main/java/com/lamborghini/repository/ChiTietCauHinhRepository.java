package com.lamborghini.repository;

import com.lamborghini.entity.ChiTietCauHinh;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChiTietCauHinhRepository extends JpaRepository<ChiTietCauHinh, Integer> {

    // UC028: đếm số bản cấu hình đang dùng xe này
    long countByXe_MaXe(Integer maXe);
}
