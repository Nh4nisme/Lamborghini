package com.lamborghini.dto.ai;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO chứa metadata của mỗi tài liệu RAG trả về qua SSE event "related",
 * giúp Frontend hiển thị thẻ liên kết nhanh tới trang chi tiết (dòng xe, cấu hình xe, tin tức, showroom).
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ThongTinLienQuan {
    /** Loại thực thể: "dongxe", "xe", "tintuc", hoặc "showroom". */
    private String type;
    /** Mã định danh của thực thể trong database. */
    private Integer id;
    /** Tiêu đề hiển thị trên thẻ gợi ý. */
    private String title;
    /** Mô tả ngắn hiển thị trên thẻ gợi ý. */
    private String description;
    /** Đường dẫn hình ảnh đại diện (nếu có). */
    private String imageUrl;
}
