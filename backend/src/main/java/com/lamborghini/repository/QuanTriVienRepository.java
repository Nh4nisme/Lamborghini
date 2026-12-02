package com.lamborghini.repository;

import com.lamborghini.entity.QuanTriVien;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

//Son: Repository này do s0nwchef tạo mới (commit 603c16f)
public interface QuanTriVienRepository extends JpaRepository<QuanTriVien, Integer> {
    //Son
    Optional<QuanTriVien> findByTaiKhoan_MaTaiKhoan(Integer maTK);
}
