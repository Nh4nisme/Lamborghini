package com.lamborghini.repository;

import com.lamborghini.entity.XeTuyChonCauHinh;
import com.lamborghini.entity.XeTuyChonCauHinhId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface XeTuyChonCauHinhRepository extends JpaRepository<XeTuyChonCauHinh, XeTuyChonCauHinhId> {

    // UC028: xóa các liên kết xe - tùy chọn trước khi xóa xe (DB không cascade)
    void deleteByXe_MaXe(Integer maXe);

    // UC029: các xe đang áp dụng một tùy chọn
    List<XeTuyChonCauHinh> findByTuyChonCauHinh_MaTuyChon(Integer maTuyChon);

    // UC029: xóa tùy chọn thì xóa liên kết với xe trước
    void deleteByTuyChonCauHinh_MaTuyChon(Integer maTuyChon);

    // UC029: toàn bộ cặp (maTuyChon, maXe), lấy một lần để ghép vào danh sách
    @Query("SELECT l.xeTuyChonCauHinhId.maTuyChon, l.xeTuyChonCauHinhId.maXe FROM XeTuyChonCauHinh l")
    List<Object[]> findAllCapTuyChonXe();
}
