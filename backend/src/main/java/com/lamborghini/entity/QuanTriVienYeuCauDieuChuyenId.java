package com.lamborghini.entity;

import jakarta.persistence.Embeddable;
import lombok.Data;

import java.io.Serializable;

@Embeddable
@Data
public class QuanTriVienYeuCauDieuChuyenId implements Serializable {
    private Integer maQT;
    private Integer maYeuCauDieuChuyen;
}
