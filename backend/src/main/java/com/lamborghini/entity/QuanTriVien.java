package com.lamborghini.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;

@Entity
@Table(name = "quan_tri_vien")
@Data
@NoArgsConstructor
@AllArgsConstructor
//Son: Entity này do s0nwchef tạo mới (commit 603c16f)
public class QuanTriVien {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ma_qt")
    private Integer maQT;

    @Column(name = "cap_quyen")
    private String capQuyen;

    @Column(name = "mo_ta_ngan")
    private String moTaNgan;

    @OneToOne
    @JoinColumn(name = "ma_tk")
    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private TaiKhoan taiKhoan;

}
