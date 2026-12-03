package com.lamborghini.config;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

// UC009: Kiểm tra giới hạn tần suất gọi API AI theo IP
class AIRateLimiterTest {

    @Test
    void allowRequest_toiDa10LanMoiPhutVaChanLan11() {
        AIRateLimiter limiter = new AIRateLimiter();
        String ip = "192.168.1.10";

        for (int i = 0; i < 10; i++) {
            assertTrue(limiter.allowRequest(ip), "Lần thứ " + (i + 1) + " phải được phép");
        }
        assertFalse(limiter.allowRequest(ip), "Lần thứ 11 phải bị chặn");
    }

    @Test
    void allowRequest_haiIpDocLapKhongAnhHuongNhau() {
        AIRateLimiter limiter = new AIRateLimiter();

        for (int i = 0; i < 10; i++) {
            assertTrue(limiter.allowRequest("10.0.0.1"));
        }
        assertFalse(limiter.allowRequest("10.0.0.1"));
        assertTrue(limiter.allowRequest("10.0.0.2"));
    }
}
