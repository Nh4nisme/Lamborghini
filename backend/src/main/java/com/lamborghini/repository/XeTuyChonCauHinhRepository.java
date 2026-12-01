package com.lamborghini.repository;

import com.lamborghini.entity.XeTuyChonCauHinh;
import com.lamborghini.entity.XeTuyChonCauHinhId;
import org.springframework.data.jpa.repository.JpaRepository;

public interface XeTuyChonCauHinhRepository extends JpaRepository<XeTuyChonCauHinh, XeTuyChonCauHinhId> {

    // UC028: xóa các liên kết xe - tùy chọn trước khi xóa xe (DB không cascade)
    void deleteByXe_MaXe(Integer maXe);
}
