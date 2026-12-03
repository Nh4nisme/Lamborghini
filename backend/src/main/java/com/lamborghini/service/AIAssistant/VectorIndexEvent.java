package com.lamborghini.service.AIAssistant;

/**
 * Sự kiện đồng bộ tăng dần Vector Store khi dữ liệu DongXe, Xe, TinTuc hoặc Showroom thay đổi.
 */
public record VectorIndexEvent(EntityType type, Integer id, Action action) {

    public enum EntityType {
        DONG_XE, XE, TIN_TUC, SHOWROOM
    }

    public enum Action {
        UPSERT, DELETE
    }

    public static VectorIndexEvent upsert(EntityType type, Integer id) {
        return new VectorIndexEvent(type, id, Action.UPSERT);
    }

    public static VectorIndexEvent delete(EntityType type, Integer id) {
        return new VectorIndexEvent(type, id, Action.DELETE);
    }
}
