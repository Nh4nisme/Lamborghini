package com.lamborghini.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.lamborghini.enums.TrangThaiXe;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigInteger;
import java.util.List;

@Entity
@Table( name = "xe")
@Data
@NoArgsConstructor
@AllArgsConstructor

public class Xe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ma_xe")
    private Integer maXe;

    @Column(name = "ten_phien_ban")
    private String tenPhienBan;

    @Column(name = "gia_khoi_diem")
    private BigInteger giaKhoiDiem;

    @Column(name = "dong_co")
    private String dongCo;

    @Column(name = "cong_suat")
    private Integer congSuat;

    @Column(name = "toc_do_toi_da")
    private Integer tocDoToiDa;

    @Column(name = "hinh_anh")
    private String hinhAnh;

    @Column(name = "mo_ta")
    private String moTa;

    @Column(name = "trang_thai")
    @Enumerated(EnumType.STRING)
    private TrangThaiXe trangThai;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ma_dong_xe")
    @JsonIgnore
    private DongXe dongXe;

    // Xuất maDongXe ra JSON để frontend biết phiên bản thuộc dòng xe nào
    // (vd. quay từ /configurator/{maXe} về /models/{maDongXe}) mà không phải đoán theo maXe.
    //Son: thêm getter getMaDongXe() với @JsonProperty (commit 989e1bf)
    @JsonProperty("maDongXe")
    public Integer getMaDongXe() {
        return dongXe != null ? dongXe.getMaDongXe() : null;
    }

    @OneToMany(mappedBy = "xe")
    @JsonIgnore
    private List<XeTuyChonCauHinh> danhSachTuyChon;

    @OneToMany(mappedBy = "xe")
    @JsonIgnore
    private List<PhuTungCoBan> danhSachPhuTung;

    @Column(name = "gia_toc")
    private Integer giaToc;

    @Column(name = "toc_do_dong_co")
    private Integer tocDoDongCo;

    @Column(name = "phan_khoi")
    private Integer phanKhoi;

    @OneToMany(mappedBy = "xe")
    @JsonIgnore
    private List<LichHen> danhSachLichHen;

    @OneToMany(mappedBy = "xe")
    @JsonIgnore
    private List<ChiTietCauHinh> danhSachChiTietCauHinh;

}
