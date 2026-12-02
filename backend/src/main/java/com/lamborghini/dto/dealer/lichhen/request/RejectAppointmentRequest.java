package com.lamborghini.dto.dealer.lichhen.request;

import jakarta.validation.constraints.NotBlank;

public record RejectAppointmentRequest(
        @NotBlank(message = "Lý do từ chối không được để trống")
        String lyDoTuChoi
) {
}
