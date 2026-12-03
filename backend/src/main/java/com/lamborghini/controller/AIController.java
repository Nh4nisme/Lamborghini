package com.lamborghini.controller;

import com.lamborghini.config.AIRateLimiter;
import com.lamborghini.service.AIAssistant.AIIndexService;
import com.lamborghini.service.AIAssistant.AIService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.codec.ServerSentEvent;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import reactor.core.publisher.Flux;

import java.util.Map;


/**
 * REST Controller cung cấp các endpoint cho tính năng AI Assistant:
 * - Streaming hội thoại qua Server-Sent Events (SSE).
 * - Xóa bộ nhớ phiên chat.
 * - Lập chỉ mục lại Vector Store (chỉ dành cho SUPER_ADMIN).
 */
@RestController
@RequestMapping("/api/ai-assistant")
@RequiredArgsConstructor
@Validated
public class AIController {
    private final AIService aiService;
    private final AIIndexService aiIndexService;
    private final AIRateLimiter rateLimiter;

    /**
     * Endpoint chat streaming (SSE): trả về lần lượt các event "chunk", "related" và "done".
     * Áp dụng rate limit theo IP để tránh lạm dụng gọi Gemini API.
     */
    @GetMapping(value = "/chat/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<ServerSentEvent<String>> chatStream(@RequestParam @NotBlank @Size(max = 500) String message,
                                                    @RequestParam @NotBlank String sessionId,
                                                    HttpServletRequest http) {
        if (!rateLimiter.allowRequest(http.getRemoteAddr())) {
            return Flux.error(new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS));
        }
        return aiService.chatStream(message, sessionId);
    }

    /**
     * Lập chỉ mục lại toàn bộ Vector Store từ database.
     * Phân quyền hasRole("SUPER_ADMIN") trong SecurityConfig.
     */
    @PostMapping("/reindex")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<Map<String, Integer>> reindex() {
        return ResponseEntity.ok(Map.of("indexed", aiIndexService.reindexAll()));
    }

    /**
     * Xóa lịch sử hội thoại trong ChatMemory của một phiên chat cụ thể.
     */
    @DeleteMapping("/session/{sessionId}")
    public ResponseEntity<Void> clearSession(@PathVariable String sessionId) {
        aiService.clearSession(sessionId);
        return ResponseEntity.noContent().build();
    }

}
