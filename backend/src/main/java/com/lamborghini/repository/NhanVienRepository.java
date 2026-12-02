package com.lamborghini.repository;

import com.lamborghini.entity.NhanVien;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface NhanVienRepository extends JpaRepository<NhanVien, Integer> {
    NhanVien findByTaiKhoan_MaTaiKhoan(Integer maTK);

    // Dealer đang hoạt động của 1 showroom, dùng cho danh sách chọn khi phân công / điều chuyển
    //Son - UC037: Dealer cùng showroom
    @Query("SELECT nv FROM NhanVien nv JOIN FETCH nv.taiKhoan tk " +
            "WHERE nv.showroom.maShowroom = :maShowroom " +
            "AND tk.trangThai = com.lamborghini.enums.TrangThaiTaiKhoan.HOAT_DONG " +
            "ORDER BY nv.maNV")
    List<NhanVien> findDealerHoatDongTheoShowroom(@Param("maShowroom") Integer maShowroom);

    // Đếm số dealer thuộc showroom
    Integer countByShowroom_MaShowroom(Integer maShowroom);

    long countByShowroom_MaShowroomIn(List<Integer> showroomIds);
}
