package com.lamborghini.service;

import com.lamborghini.dto.admin.danhMucXe.request.CapNhatXeRequest;
import com.lamborghini.dto.admin.danhMucXe.response.XeResponse;
import com.lamborghini.entity.DongXe;
import com.lamborghini.entity.Xe;
import com.lamborghini.enums.TrangThaiXe;
import com.lamborghini.exception.NotFoundException;
import com.lamborghini.repository.DongXeRepository;
import com.lamborghini.repository.PhuTungCoBanRepository;
import com.lamborghini.repository.XeRepository;
import com.lamborghini.service.AIAssistant.VectorIndexEvent;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

import java.math.BigInteger;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

// UC027: Cập nhật thông tin xe (ModelService)
@ExtendWith(MockitoExtension.class)
class ModelServiceTest {

    @Mock
    private DongXeRepository dongXeRepository;
    @Mock
    private XeRepository xeRepository;
    @Mock
    private PhuTungCoBanRepository phuTungCoBanRepository;
    @Mock
    private ApplicationEventPublisher eventPublisher;

    @InjectMocks
    private ModelService modelService;

    private static Xe taoXeMau() {
        DongXe dx = new DongXe();
        dx.setMaDongXe(1);
        dx.setTenDongXe("Revuelto");

        Xe xe = new Xe();
        xe.setMaXe(1);
        xe.setTenPhienBan("Revuelto");
        xe.setGiaKhoiDiem(BigInteger.valueOf(38_000_000_000L));
        xe.setDongCo("V12 6.5L");
        xe.setCongSuat(1015);
        xe.setTocDoToiDa(350);
        xe.setHinhAnh("https://img/old.jpg");
        xe.setMoTa("Mô tả cũ");
        xe.setTrangThai(TrangThaiXe.HIEN_THI);
        xe.setDongXe(dx);
        xe.setGiaToc(25);
        xe.setTocDoDongCo(9500);
        xe.setPhanKhoi(6498);
        return xe;
    }

    @Test
    void capNhatXeMotPhan_capNhatGiaVaHinhAnh_giuNguyenTruongKhongTruyen() {
        Xe xe = taoXeMau();
        when(xeRepository.findByMaXe(1)).thenReturn(xe);
        when(xeRepository.save(any(Xe.class))).thenAnswer(inv -> inv.getArgument(0));

        CapNhatXeRequest req = new CapNhatXeRequest(
                null,
                BigInteger.valueOf(40_500_000_000L),
                "   ",
                null,
                null,
                "https://img/new-revuelto.jpg",
                null,
                TrangThaiXe.BAN_NHAP,
                null,
                null,
                null,
                null
        );

        XeResponse res = modelService.capNhatXeMotPhan(1, req);

        assertEquals("Revuelto", res.tenPhienBan());
        assertEquals("V12 6.5L", res.dongCo());
        assertEquals(BigInteger.valueOf(40_500_000_000L), res.giaKhoiDiem());
        assertEquals("https://img/new-revuelto.jpg", res.hinhAnh());
        assertEquals(TrangThaiXe.BAN_NHAP, res.trangThai());
        verify(xeRepository).save(xe);
        verify(eventPublisher).publishEvent(any(VectorIndexEvent.class));
    }

    @Test
    void capNhatXeMotPhan_xeKhongTonTai_nemNotFoundException() {
        when(xeRepository.findByMaXe(999)).thenReturn(null);

        CapNhatXeRequest req = new CapNhatXeRequest(
                "Test", null, null, null, null, null, null, null, null, null, null, null
        );

        assertThrows(NotFoundException.class, () -> modelService.capNhatXeMotPhan(999, req));
        verify(xeRepository, never()).save(any());
        verifyNoInteractions(eventPublisher);
    }
}
