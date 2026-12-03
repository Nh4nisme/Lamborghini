package com.lamborghini.config;

import com.lamborghini.ai.LamborghiniTools;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.MessageChatMemoryAdvisor;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.chat.memory.MessageWindowChatMemory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * Cấu hình các bean cốt lõi cho AI Assistant (Spring AI):
 * - Bộ nhớ hội thoại ngắn hạn (ChatMemory) lưu trong RAM.
 * - ChatClient gắn sẵn advisor quản lý lịch sử chat và bộ công cụ truy vấn dữ liệu (LamborghiniTools).
 * - Bật @EnableScheduling (dọn rate limiter) và @EnableAsync (đồng bộ Vector Store bất đồng bộ).
 */
@Configuration
@EnableScheduling
@EnableAsync
public class AIConfig {

    /**
     * Lưu tối đa 10 tin nhắn gần nhất cho mỗi phiên (conversationId) trong bộ nhớ RAM.
     */
    @Bean
    public ChatMemory chatMemory() {
        return MessageWindowChatMemory.builder().maxMessages(10).build();
    }

    /**
     * Khởi tạo ChatClient mặc định:
     * - MessageChatMemoryAdvisor: tự động nạp/lưu lịch sử hội thoại theo conversationId.
     * - defaultTools(lamborghiniTools): cho phép LLM chủ động gọi tool tìm xe theo giá hoặc tìm showroom theo khu vực.
     */
    @Bean
    public ChatClient chatClient(ChatClient.Builder builder,
                                 ChatMemory chatMemory,
                                 LamborghiniTools lamborghiniTools) {
        return builder
                .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
                .defaultTools(lamborghiniTools)
                .build();
    }
}

