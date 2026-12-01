package com.lamborghini.repository;

import com.lamborghini.dto.admin.showroom.response.ShowroomResponse;
import com.lamborghini.entity.Showroom;
import com.lamborghini.enums.TrangThaiShowroom;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Map;

public interface ShowroomRepository extends JpaRepository<Showroom, Integer> {

    List<Showroom> findAllByTrangThaiOrderByKhuVucAsc(TrangThaiShowroom trangThai);

    //Tìm showroom theo trạng thái phục vụ riêng cho chức năng AI Assistant
    List<Showroom> findByTrangThai(TrangThaiShowroom trangThai);
    //------------ chức năng showroom của admin -----------------
// lấy tất cả showroom trong hệ thống
    @Query(value = "SELECT \n" +
            "CONCAT('SR-', LPAD(s.ma_showroom, 3, '0')) AS maShowroom,\n" +
            "s.trang_thai AS trangThai,\n" +
            "s.ten_showroom AS tenShowroom,\n" +
            "s.dia_chi AS diaChi\n" +
            "FROM showroom s", nativeQuery = true)
    List<ShowroomResponse> getAllShowroom();
}
