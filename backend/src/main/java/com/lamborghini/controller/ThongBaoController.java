package com.lamborghini.controller;

import com.lamborghini.dto.global.MessageResponse;
import com.lamborghini.dto.thongbao.response.ThongBaoResponse;
import com.lamborghini.dto.thongbao.response.ThongBaoSummaryResponse;
import com.lamborghini.service.ThongBaoService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class ThongBaoController {

    private final ThongBaoService thongBaoService;

    @GetMapping
    public ThongBaoSummaryResponse getMyNotifications(@AuthenticationPrincipal Jwt jwt) {
        return thongBaoService.getThongBaoCuaToi(Integer.valueOf(jwt.getSubject()));
    }

    @GetMapping("/unread-count")
    public Map<String, Long> getUnreadCount(@AuthenticationPrincipal Jwt jwt) {
        long count = thongBaoService.getSoLuongChuaDoc(Integer.valueOf(jwt.getSubject()));
        return Map.of("unreadCount", count);
    }

    @PutMapping("/{id}/read")
    public ThongBaoResponse markAsRead(@PathVariable Integer id, @AuthenticationPrincipal Jwt jwt) {
        return thongBaoService.danhDauDaDoc(id, Integer.valueOf(jwt.getSubject()));
    }

    @PutMapping("/read-all")
    public MessageResponse markAllAsRead(@AuthenticationPrincipal Jwt jwt) {
        return thongBaoService.danhDauTatCaDaDoc(Integer.valueOf(jwt.getSubject()));
    }
}
