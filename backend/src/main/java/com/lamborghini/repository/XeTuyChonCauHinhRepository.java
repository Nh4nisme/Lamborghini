package com.lamborghini.repository;

import com.lamborghini.entity.XeTuyChonCauHinh;
import com.lamborghini.entity.XeTuyChonCauHinhId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface XeTuyChonCauHinhRepository extends JpaRepository<XeTuyChonCauHinh, XeTuyChonCauHinhId> {

    //Son - UC028
    void deleteByXe_MaXe(Integer maXe);

    //Son - UC029
    List<XeTuyChonCauHinh> findByTuyChonCauHinh_MaTuyChon(Integer maTuyChon);

    //Son - UC029
    void deleteByTuyChonCauHinh_MaTuyChon(Integer maTuyChon);

    //Son - UC029
    @Query("SELECT l.xeTuyChonCauHinhId.maTuyChon, l.xeTuyChonCauHinhId.maXe FROM XeTuyChonCauHinh l")
    List<Object[]> findAllCapTuyChonXe();
}
