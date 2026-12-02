package com.lamborghini.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.lamborghini.enums.TrangThaiYeuCauDieuChuyen;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;

// Cột ma_lich_hen_cho_xu_ly trong DB là cột tự sinh (generated) nên không map vào entity
@Entity
@Table(name = "yeu_cau_dieu_chuyen")
@Data
@NoArgsConstructor
@AllArgsConstructor
//Son: Entity này do s0nwchef tạo mới (commit 90ee7c6) - UC037
public class YeuCauDieuChuyen {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ma_yeu_cau_dieu_chuyen")
    private Integer maYeuCauDieuChuyen;

    @Column(name = "noi_dung_dieu_chuyen")
    private String noiDungDieuChuyen;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai")
    private TrangThaiYeuCauDieuChuyen trangThai;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ma_lich_hen")
    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private LichHen lichHen;

    // Dealer cũ (người xin điều chuyển / người đang giữ lịch)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ma_nv_tu_choi")
    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private NhanVien nhanVienTuChoi;

    // Dealer mới nhận lịch
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ma_nv_thay_the")
    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private NhanVien nhanVienThayThe;

}
