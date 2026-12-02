package com.lamborghini.dto.cauhinh.reponse;

import com.lamborghini.entity.Xe;
import com.lamborghini.enums.TrangThaiXe;

import java.math.BigInteger;

//Son - UC004: DTO thông tin xe cho configurator, thay cho entity Xe (giữ nguyên tên trường JSON cũ, có maDongXe)
public record XeCauHinhResponse(
        Integer maXe,
        String tenPhienBan,
        BigInteger giaKhoiDiem,
        String dongCo,
        Integer congSuat,
        Integer tocDoToiDa,
        String hinhAnh,
        String moTa,
        TrangThaiXe trangThai,
        Integer maDongXe,
        Integer giaToc,
        Integer tocDoDongCo,
        Integer phanKhoi
) {
    public static XeCauHinhResponse from(Xe x) {
        return new XeCauHinhResponse(
                x.getMaXe(),
                x.getTenPhienBan(),
                x.getGiaKhoiDiem(),
                x.getDongCo(),
                x.getCongSuat(),
                x.getTocDoToiDa(),
                x.getHinhAnh(),
                x.getMoTa(),
                x.getTrangThai(),
                x.getDongXe() != null ? x.getDongXe().getMaDongXe() : null,
                x.getGiaToc(),
                x.getTocDoDongCo(),
                x.getPhanKhoi()
        );
    }
}
