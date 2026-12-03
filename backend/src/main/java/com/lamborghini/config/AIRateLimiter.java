package com.lamborghini.config;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

/**
 * Bộ giới hạn tần suất (Rate Limiter) đơn giản theo cơ chế Fixed Window trong RAM.
 * Dùng để chặn spam gọi API AI theo địa chỉ IP của client.
 */
@Component
public class AIRateLimiter {

    /** Số request tối đa cho phép trong mỗi cửa sổ thời gian (theo từng key/IP). */
    private static final int MAX_REQUESTS_PER_MINUTE = 10;
    /** Độ dài một cửa sổ thời gian: 60 giây. */
    private static final long WINDOW_MS = 60_000;

    private static class Window {
        long start;
        int count;
    }

    private final Map<String, Window> windows = new HashMap<>();

    /**
     * Kiểm tra và ghi nhận một request mới cho {@code key} (thường là IP client).
     *
     * @return {@code true} nếu vẫn trong hạn mức, {@code false} nếu đã vượt quá {@link #MAX_REQUESTS_PER_MINUTE}.
     */
    public synchronized boolean allowRequest(String key) {
        long now = System.currentTimeMillis();
        Window w = windows.get(key);
        if (w == null || now - w.start >= WINDOW_MS) {
            w = new Window();
            w.start = now;
            windows.put(key, w);
        }
        w.count++;
        return w.count <= MAX_REQUESTS_PER_MINUTE;
    }

    // Dọn các cửa sổ đã hết hạn để Map không phình to
    @Scheduled(fixedRate = 300_000)
    public synchronized void cleanup() {
        long now = System.currentTimeMillis();
        windows.entrySet().removeIf(e -> now - e.getValue().start >= WINDOW_MS);
    }
}

