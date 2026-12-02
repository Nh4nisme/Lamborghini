package com.lamborghini.dto.lichhen.request;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public record RescheduleAppointmentRequest(
        @NotNull(message = "Vui lòng chọn ngày giờ hẹn mới")
        @Future(message = "Thời gian hẹn mới phải ở trong tương lai")
        LocalDateTime thoiGianHen
) {}