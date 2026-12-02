package com.lamborghini.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.time.LocalDate;

// Lịch sử admin xử lý yêu cầu điều chuyển: ai xử lý, lý do, ngày nào
@Entity
@Table(name = "quan_tri_vien_yeu_cau_dieu_chuyen")
@Data
@NoArgsConstructor
@AllArgsConstructor
//Son: Entity này do s0nwchef tạo mới (commit 90ee7c6) - UC037
public class QuanTriVienYeuCauDieuChuyen {

    @EmbeddedId
    private QuanTriVienYeuCauDieuChuyenId id;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("maQT")
    @JoinColumn(name = "ma_qt")
    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private QuanTriVien quanTriVien;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("maYeuCauDieuChuyen")
    @JoinColumn(name = "ma_yeu_cau_dieu_chuyen")
    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private YeuCauDieuChuyen yeuCauDieuChuyen;

    @Column(name = "ly_do")
    private String lyDo;

    @Column(name = "ngay_dieu_chuyen")
    private LocalDate ngayDieuChuyen;

}
