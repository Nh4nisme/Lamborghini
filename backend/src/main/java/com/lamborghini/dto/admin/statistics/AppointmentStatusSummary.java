package com.lamborghini.dto.admin.statistics;

public record AppointmentStatusSummary(
        long total,
        long choXacNhan,
        long daXacNhan,
        long tuChoi,
        long huy
) {}
