package com.lamborghini.controller;

import com.lamborghini.config.AIRateLimiter;
import com.lamborghini.config.SecurityConfig;
import com.lamborghini.service.AIAssistant.AIIndexService;
import com.lamborghini.service.AIAssistant.AIService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.codec.ServerSentEvent;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import reactor.core.publisher.Flux;

import static com.lamborghini.controller.TaiKhoanGiaLap.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// UC009: Trò chuyện với trợ lý ảo (Guest dùng không cần đăng nhập)
@WebMvcTest(AIController.class)
@Import(SecurityConfig.class)
@TestPropertySource(properties = "app.cors.allowed-origins=http://localhost:5173")
class AIControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AIService aiService;
    @MockitoBean
    private AIIndexService aiIndexService;
    @MockitoBean
    private AIRateLimiter rateLimiter;
    @MockitoBean
    private JwtDecoder jwtDecoder;

    @Test
    void chatStream_guestKhongDangNhap_duocPhepVaTraSse() throws Exception {
        when(rateLimiter.allowRequest(anyString())).thenReturn(true);
        when(aiService.chatStream("Xe Revuelto giá bao nhiêu?", "sess-1")).thenReturn(
                Flux.just(
                        ServerSentEvent.builder("{\"text\":\"Revuelto có giá khởi điểm...\"}").event("chunk").build(),
                        ServerSentEvent.builder("{}").event("done").build()
                )
        );

        mockMvc.perform(get("/api/ai-assistant/chat/stream")
                        .param("message", "Xe Revuelto giá bao nhiêu?")
                        .param("sessionId", "sess-1"))
                .andExpect(status().isOk());

        verify(aiService).chatStream("Xe Revuelto giá bao nhiêu?", "sess-1");
    }

    @Test
    void chatStream_vuotRateLimit_tra429() throws Exception {
        when(rateLimiter.allowRequest(anyString())).thenReturn(false);

        var mvcResult = mockMvc.perform(get("/api/ai-assistant/chat/stream")
                        .param("message", "Xin chào")
                        .param("sessionId", "sess-1"))
                .andExpect(request().asyncStarted())
                .andReturn();

        Object asyncResult = mvcResult.getAsyncResult();
        org.junit.jupiter.api.Assertions.assertInstanceOf(
                org.springframework.web.server.ResponseStatusException.class, asyncResult);
        var ex = (org.springframework.web.server.ResponseStatusException) asyncResult;
        org.junit.jupiter.api.Assertions.assertEquals(
                org.springframework.http.HttpStatus.TOO_MANY_REQUESTS, ex.getStatusCode());

        verifyNoInteractions(aiService);
    }

    @Test
    void chatStream_messageRongHoacQua500KyTu_tra400() throws Exception {
        mockMvc.perform(get("/api/ai-assistant/chat/stream")
                        .param("message", "   ")
                        .param("sessionId", "sess-1"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(get("/api/ai-assistant/chat/stream")
                        .param("message", "a".repeat(501))
                        .param("sessionId", "sess-1"))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(aiService);
    }

    @Test
    void clearSession_guestKhongDangNhap_tra204() throws Exception {
        mockMvc.perform(delete("/api/ai-assistant/session/sess-1"))
                .andExpect(status().isNoContent());

        verify(aiService).clearSession("sess-1");
    }

    @Test
    void reindex_superAdmin_tra200() throws Exception {
        when(aiIndexService.reindexAll()).thenReturn(15);

        mockMvc.perform(post("/api/ai-assistant/reindex").with(superAdmin(1)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.indexed").value(15));

        verify(aiIndexService).reindexAll();
    }

    @Test
    void reindex_guestHoacKhachHang_biTuChoi() throws Exception {
        mockMvc.perform(post("/api/ai-assistant/reindex"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/ai-assistant/reindex").with(khach(10)))
                .andExpect(status().isForbidden());

        verifyNoInteractions(aiIndexService);
    }
}
