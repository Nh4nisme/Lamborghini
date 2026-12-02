package com.lamborghini.dto.showroom.response;


import java.sql.Time;


public record ShowroomResponseGuest(
        Integer maShowroom,
        String tenShowroom,
        String diaChi,
        String khuVuc,
        Time gioMoCua,
        Time gioDongCua,
        String soDienThoai,
        String trangThaiShowroom
) {
}
