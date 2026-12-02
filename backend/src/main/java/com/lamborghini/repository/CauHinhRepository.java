package com.lamborghini.repository;

import com.lamborghini.entity.CauHinh;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CauHinhRepository extends JpaRepository<CauHinh, Integer> {

    boolean existsByTaiKhoan_MaTaiKhoanAndTenCauHinh(Integer maTK, String tenCauHinh);

    boolean existsByMaChiaSe(String maChiaSe);

    List<CauHinh> getAllByTaiKhoan_MaTaiKhoan(Integer maTK);

    //Son - UC004: cấu hình theo mã chia sẻ
    Optional<CauHinh> findByMaChiaSe(String maChiaSe);

    //Xóa tất cả cấu hình của tài khoản
    void deleteByTaiKhoan_MaTaiKhoan(Integer maTaiKhoan);

    //Đếm số cấu hình của tài khoản
    long countByTaiKhoan_MaTaiKhoan(Integer maTaiKhoan);
}
