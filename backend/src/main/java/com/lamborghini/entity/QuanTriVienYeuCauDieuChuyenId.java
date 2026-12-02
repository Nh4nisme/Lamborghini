package com.lamborghini.entity;

import jakarta.persistence.Embeddable;
import lombok.Data;

import java.io.Serializable;

@Embeddable
@Data
//Son: Composite key do s0nwchef tạo (commit 90ee7c6) - UC037
public class QuanTriVienYeuCauDieuChuyenId implements Serializable {
    private Integer maQT;
    private Integer maYeuCauDieuChuyen;
}
