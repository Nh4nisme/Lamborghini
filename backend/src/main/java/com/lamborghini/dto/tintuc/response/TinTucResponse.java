package com.lamborghini.dto.tintuc.response;

import com.lamborghini.enums.LoaiTinTuc;
import com.lamborghini.enums.TrangThaiTinTuc;
import jakarta.persistence.*;


import java.time.LocalDateTime;

public record TinTucResponse(
        Integer maTinTuc,
        String tieuDe,
        String noiDung,
        String hinhAnh,
        String loaiTinTuc,
        LocalDateTime ngayDang,
        String trangThaiTinTuc
) {
}

