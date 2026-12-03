package com.lamborghini.service;

import com.lamborghini.service.AIAssistant.AIService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Answers;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.http.codec.ServerSentEvent;
import org.springframework.test.util.ReflectionTestUtils;
import reactor.core.publisher.Flux;
import tools.jackson.databind.ObjectMapper;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

// UC009: Trò chuyện với trợ lý ảo (AIService)
@ExtendWith(MockitoExtension.class)
class AIServiceTest {

    @Mock(answer = Answers.RETURNS_DEEP_STUBS)
    private ChatClient chatClient;
    @Mock
    private ChatMemory chatMemory;
    @Mock
    private VectorStore vectorStore;

    private AIService aiService;

    @BeforeEach
    void setUp() {
        aiService = new AIService(chatClient, chatMemory, vectorStore, new ObjectMapper());
        ReflectionTestUtils.setField(aiService, "topK", 5);
        ReflectionTestUtils.setField(aiService, "similarityThreshold", 0.7);
    }

    @Test
    void chatStream_coKetQuaVectorStore_traChunkRelatedVaDone() {
        Document doc = new Document("Thông tin xe Revuelto", Map.of(
                "type", "XE",
                "id", 1,
                "ten", "Revuelto",
                "moTa", "Siêu xe V12 hybrid",
                "hinhAnh", "https://img/revuelto.jpg"
        ));
        when(chatMemory.get("sess-1")).thenReturn(List.of());
        when(vectorStore.similaritySearch(any(SearchRequest.class))).thenReturn(List.of(doc));
        when(chatClient.prompt()
                .system(any(java.util.function.Consumer.class))
                .user("Giới thiệu Revuelto")
                .advisors(any(java.util.function.Consumer.class))
                .stream()
                .content())
                .thenReturn(Flux.just("Revuelto là ", "siêu xe V12."));

        List<ServerSentEvent<String>> events = aiService.chatStream("Giới thiệu Revuelto", "sess-1")
                .collectList()
                .block();

        assertNotNull(events);
        assertEquals(4, events.size());
        assertEquals("chunk", events.get(0).event());
        assertTrue(events.get(0).data().contains("Revuelto là "));
        assertEquals("chunk", events.get(1).event());
        assertEquals("related", events.get(2).event());
        assertTrue(events.get(2).data().contains("Revuelto"));
        assertEquals("done", events.get(3).event());
    }

    @Test
    void chatStream_loiVectorStore_traThongBaoSuCoVaDone() {
        when(chatMemory.get("sess-err")).thenReturn(List.of());
        when(vectorStore.similaritySearch(any(SearchRequest.class)))
                .thenThrow(new RuntimeException("DB connection error"));

        List<ServerSentEvent<String>> events = aiService.chatStream("Hỏi xe", "sess-err")
                .collectList()
                .block();

        assertNotNull(events);
        assertEquals(2, events.size());
        assertEquals("chunk", events.get(0).event());
        assertTrue(events.get(0).data().contains("sự cố kỹ thuật"));
        assertEquals("done", events.get(1).event());
    }

    @Test
    void clearSession_xoaChatMemoryTheoSessionId() {
        aiService.clearSession("sess-123");

        verify(chatMemory).clear("sess-123");
    }
}
