package com.lamborghini.repository;

import com.lamborghini.entity.KhachHang;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface KhachHangRepository extends JpaRepository<KhachHang, Integer> {
    KhachHang findByTaiKhoan_MaTaiKhoan(Integer maTK);
    
    //Lấy danh sách khách hàng có phân trang
    @Query("SELECT kh FROM KhachHang kh JOIN FETCH kh.taiKhoan tk WHERE tk.vaiTro = com.lamborghini.enums.VaiTro.CUSTOMER ORDER BY tk.ngayTao DESC")
    Page<KhachHang> findAllCustomersWithPagination(Pageable pageable);
}
