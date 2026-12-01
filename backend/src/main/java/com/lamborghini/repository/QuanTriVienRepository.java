package com.lamborghini.repository;

import com.lamborghini.entity.QuanTriVien;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface QuanTriVienRepository extends JpaRepository<QuanTriVien, Integer> {
    Optional<QuanTriVien> findByTaiKhoan_MaTaiKhoan(Integer maTK);
}
