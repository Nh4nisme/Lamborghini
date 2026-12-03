package com.lamborghini.ai;

import com.lamborghini.enums.TrangThaiShowroom;
import com.lamborghini.enums.TrangThaiXe;
import com.lamborghini.repository.ShowroomRepository;
import com.lamborghini.repository.XeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;

/**
 * Bộ công cụ (Function Calling / Tool Calling) của Spring AI dành cho trợ lý Lamborghini.
 * Được đăng ký làm defaultTools trong AIConfig để LLM có thể chủ động truy vấn dữ liệu
 * chính xác từ database khi RAG Vector Store không đủ (ví dụ: lọc khoảng giá hoặc tìm theo khu vực).
 */
@Component
@RequiredArgsConstructor
public class LamborghiniTools {
    /** Dữ liệu rút gọn của phiên bản xe trả về cho LLM. */
    public record XeInfo(String tenPhienBan, String gia, String congSuat, String tocDoToiDa) {}

    /** Dữ liệu rút gọn của showroom trả về cho LLM. */
    public record ShowroomInfo(String ten, String diaChi, String soDienThoai) {}

    private final XeRepository xeRepository;
    private final ShowroomRepository showroomRepository;

    /**
     * Tool tìm kiếm các phiên bản xe đang hiển thị theo từ khóa tên và khoảng giá (VNĐ).
     * Giới hạn tối đa 10 kết quả để tránh làm phình ngữ cảnh prompt.
     */
    @Tool(description = "Tìm các phiên bản xe Lamborghini theo từ khóa tên và khoảng giá (VNĐ)")
    public List<XeInfo> searchCars(
            @ToolParam(description = "Từ khóa tên phiên bản", required = false) String keyword,
            @ToolParam(description = "Giá tối thiểu (VNĐ)", required = false) Long minPrice,
            @ToolParam(description = "Giá tối đa (VNĐ)", required = false) Long maxPrice) {
        String k = keyword == null ? "" : keyword.toLowerCase(Locale.ROOT);
        return xeRepository.findByTrangThai(TrangThaiXe.HIEN_THI).stream()
                .filter(x -> x.getTenPhienBan() != null
                        && x.getTenPhienBan().toLowerCase(Locale.ROOT).contains(k))
                .filter(x -> inRange(x.getGiaKhoiDiem(), minPrice, maxPrice))
                .limit(10)
                .map(x -> new XeInfo(x.getTenPhienBan(), String.valueOf(x.getGiaKhoiDiem()),
                        String.valueOf(x.getCongSuat()), String.valueOf(x.getTocDoToiDa())))
                .toList();
    }

    /**
     * Tool tìm kiếm showroom đang hoạt động theo tên khu vực hoặc địa chỉ.
     */
    @Tool(description = "Tìm showroom Lamborghini theo khu vực hoặc địa chỉ")
    public List<ShowroomInfo> findShowroomByArea(
            @ToolParam(description = "Tên khu vực, ví dụ: Hà Nội, TP.HCM") String khuVuc) {
        String k = khuVuc == null ? "" : khuVuc.toLowerCase(Locale.ROOT);
        return showroomRepository.findByTrangThai(TrangThaiShowroom.HOAT_DONG).stream()
                .filter(s -> String.valueOf(s.getKhuVuc()).toLowerCase(Locale.ROOT).contains(k)
                        || String.valueOf(s.getDiaChi()).toLowerCase(Locale.ROOT).contains(k))
                .map(s -> new ShowroomInfo(s.getTenShowroom(), s.getDiaChi(), s.getSoDienThoai()))
                .toList();
    }

    // Giá có thể là Long, BigDecimal hoặc kiểu số khác nên chuyển qua BigDecimal để so sánh
    private static boolean inRange(Object gia, Long min, Long max) {
        if (gia == null) return min == null && max == null;
        BigDecimal v = new BigDecimal(String.valueOf(gia));
        if (min != null && v.compareTo(BigDecimal.valueOf(min)) < 0) return false;
        return max == null || v.compareTo(BigDecimal.valueOf(max)) <= 0;
    }
}
