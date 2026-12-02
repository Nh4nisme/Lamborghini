package com.lamborghini.dto.lichhen.request;

import java.time.LocalDateTime;

// UC012: khách đổi lịch hẹn của chính mình sang thời gian mới
public record RescheduleAppointmentRequest(
        LocalDateTime thoiGianHen
) {
}
