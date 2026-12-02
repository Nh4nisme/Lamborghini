package com.lamborghini.service;

import com.lamborghini.dto.admin.tuychon.request.TuyChonRequest;
import com.lamborghini.dto.admin.tuychon.response.TuyChonAdminResponse;
import com.lamborghini.dto.admin.tuychon.response.XoaTuyChonResponse;
import com.lamborghini.entity.TuyChonCauHinh;
import com.lamborghini.entity.Xe;
import com.lamborghini.entity.XeTuyChonCauHinh;
import com.lamborghini.entity.XeTuyChonCauHinhId;
import com.lamborghini.enums.TrangThaiTuyChonCauHinh;
import com.lamborghini.exception.NotFoundException;
import com.lamborghini.repository.ChiTietCauHinhRepository;
import com.lamborghini.repository.TuyChonCauHinhRepository;
import com.lamborghini.repository.XeRepository;
import com.lamborghini.repository.XeTuyChonCauHinhRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.function.Executable;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import com.lamborghini.exception.AppException;

import java.math.BigInteger;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

// UC029: admin quản lý tùy chọn cấu hình (s0nwchef)
@ExtendWith(MockitoExtension.class)
class AdminServiceTuyChonTest {

    @Mock
    private TuyChonCauHinhRepository tuyChonCauHinhRepository;
    @Mock
    private XeTuyChonCauHinhRepository xeTuyChonCauHinhRepository;
    @Mock
    private ChiTietCauHinhRepository chiTietCauHinhRepository;
    @Mock
    private XeRepository xeRepository;

    @InjectMocks
    private AdminService adminService;

    // ---------------- dữ liệu mẫu ----------------

    private static TuyChonRequest request(Integer nhom, String ten, String hinh, BigInteger gia, List<Integer> danhSachXe) {
        return new TuyChonRequest(nhom, ten, "Metallic #0033A0", hinh, gia, null, danhSachXe);
    }

    private static TuyChonRequest requestHopLe(List<Integer> danhSachXe) {
        return request(1, "  Blu Eleos  ", "https://img/blu-eleos.jpg", BigInteger.valueOf(150_000_000), danhSachXe);
    }

    private static TuyChonCauHinh tuyChon(int ma, String ten) {
        TuyChonCauHinh t = new TuyChonCauHinh();
        t.setMaTuyChon(ma);
        t.setNhomTuyChon(1);
        t.setTenNhomTuyChon("Màu sơn ngoại thất");
        t.setTenTuyChon(ten);
        t.setHinhAnh("https://img/" + ma + ".jpg");
        t.setGiaCongThem(BigInteger.ZERO);
        t.setTrangThai(TrangThaiTuyChonCauHinh.HIEN_THI);
        return t;
    }

    private static Xe xe(int ma) {
        Xe x = new Xe();
        x.setMaXe(ma);
        x.setTenPhienBan("Xe " + ma);
        return x;
    }

    private static XeTuyChonCauHinh lienKet(int maXe, int maTuyChon) {
        XeTuyChonCauHinhId id = new XeTuyChonCauHinhId();
        id.setMaXe(maXe);
        id.setMaTuyChon(maTuyChon);
        XeTuyChonCauHinh l = new XeTuyChonCauHinh();
        l.setXeTuyChonCauHinhId(id);
        return l;
    }

    private static void assertLoi(HttpStatus status, String thongDiep, Executable goi) {
        AppException ex = assertThrows(AppException.class, goi);
        assertEquals(status, ex.getStatus());
        assertEquals(thongDiep, ex.getMessage());
    }

    private void khongLuuGi() {
        verify(tuyChonCauHinhRepository, never()).save(any());
        verify(xeTuyChonCauHinhRepository, never()).saveAll(any());
    }

    // ---------------- themTuyChon ----------------

    @Test
    void themTuyChon_hopLeVoiHaiXe_luuTuyChonVaHaiLienKet() {
        when(tuyChonCauHinhRepository.existsByNhomTuyChonAndTenTuyChon(1, "Blu Eleos")).thenReturn(false);
        when(tuyChonCauHinhRepository.save(any(TuyChonCauHinh.class))).thenAnswer(inv -> {
            TuyChonCauHinh t = inv.getArgument(0);
            t.setMaTuyChon(50);
            return t;
        });
        when(xeTuyChonCauHinhRepository.findByTuyChonCauHinh_MaTuyChon(50)).thenReturn(List.of());
        when(xeRepository.findAllById(any())).thenReturn(List.of(xe(1), xe(2)));

        TuyChonAdminResponse ketQua = adminService.themTuyChon(requestHopLe(List.of(2, 1)));

        // tên đã cắt khoảng trắng, tên nhóm lấy theo mã nhóm, trạng thái mặc định HIEN_THI
        assertEquals(Integer.valueOf(50), ketQua.maTuyChon());
        assertEquals("Blu Eleos", ketQua.tenTuyChon());
        assertEquals("Màu sơn ngoại thất", ketQua.tenNhomTuyChon());
        assertEquals(TrangThaiTuyChonCauHinh.HIEN_THI, ketQua.trangThai());
        assertEquals(List.of(1, 2), ketQua.danhSachMaXe());

        @SuppressWarnings("unchecked")
        ArgumentCaptor<List<XeTuyChonCauHinh>> lienKetMoi = ArgumentCaptor.forClass(List.class);
        verify(xeTuyChonCauHinhRepository).saveAll(lienKetMoi.capture());
        assertEquals(2, lienKetMoi.getValue().size());
        assertEquals(Integer.valueOf(50), lienKetMoi.getValue().get(0).getXeTuyChonCauHinhId().getMaTuyChon());
    }

    @Test
    void themTuyChon_trungNhomVaTen_tra409() {
        when(tuyChonCauHinhRepository.existsByNhomTuyChonAndTenTuyChon(1, "Blu Eleos")).thenReturn(true);

        assertLoi(HttpStatus.CONFLICT, "Tùy chọn đã tồn tại", () -> adminService.themTuyChon(requestHopLe(List.of(1))));
        khongLuuGi();
    }

    @Test
    void themTuyChon_nhomKhongHopLe_tra400() {
        assertLoi(HttpStatus.BAD_REQUEST, "Nhóm tùy chọn không hợp lệ",
                () -> adminService.themTuyChon(request(99, "Blu Eleos", "https://img/a.jpg", BigInteger.ZERO, List.of())));
        verify(tuyChonCauHinhRepository, never()).existsByNhomTuyChonAndTenTuyChon(anyInt(), anyString());
        khongLuuGi();
    }

    @Test
    void themTuyChon_tenRongHoacQua150KyTu_tra400() {
        String thongDiep = "Tên tùy chọn là bắt buộc, tối đa 150 ký tự";
        assertLoi(HttpStatus.BAD_REQUEST, thongDiep,
                () -> adminService.themTuyChon(request(1, "   ", "https://img/a.jpg", BigInteger.ZERO, List.of())));
        assertLoi(HttpStatus.BAD_REQUEST, thongDiep,
                () -> adminService.themTuyChon(request(1, "a".repeat(151), "https://img/a.jpg", BigInteger.ZERO, List.of())));
        khongLuuGi();
    }

    @Test
    void themTuyChon_hinhAnhRong_tra400() {
        assertLoi(HttpStatus.BAD_REQUEST, "Hình ảnh là bắt buộc, tối đa 255 ký tự",
                () -> adminService.themTuyChon(request(1, "Blu Eleos", null, BigInteger.ZERO, List.of())));
        khongLuuGi();
    }

    @Test
    void themTuyChon_giaAm_tra400() {
        assertLoi(HttpStatus.BAD_REQUEST, "Giá cộng thêm phải lớn hơn hoặc bằng 0",
                () -> adminService.themTuyChon(request(1, "Blu Eleos", "https://img/a.jpg", BigInteger.valueOf(-1), List.of())));
        khongLuuGi();
    }

    @Test
    void themTuyChon_coXeKhongTonTai_tra400() {
        when(tuyChonCauHinhRepository.existsByNhomTuyChonAndTenTuyChon(1, "Blu Eleos")).thenReturn(false);
        when(tuyChonCauHinhRepository.save(any(TuyChonCauHinh.class))).thenAnswer(inv -> {
            TuyChonCauHinh t = inv.getArgument(0);
            t.setMaTuyChon(50);
            return t;
        });
        when(xeTuyChonCauHinhRepository.findByTuyChonCauHinh_MaTuyChon(50)).thenReturn(List.of());
        // gửi xe 1 và 999 nhưng DB chỉ có xe 1
        when(xeRepository.findAllById(any())).thenReturn(List.of(xe(1)));

        assertLoi(HttpStatus.BAD_REQUEST, "Có xe không tồn tại trong hệ thống",
                () -> adminService.themTuyChon(requestHopLe(List.of(1, 999))));
        // không tạo liên kết nào; bản ghi tùy chọn vừa lưu sẽ được @Transactional rollback khi chạy thật
        verify(xeTuyChonCauHinhRepository, never()).saveAll(any());
    }

    // ---------------- suaTuyChon ----------------

    @Test
    void suaTuyChon_doiTenTrungTuyChonKhac_tra409() {
        when(tuyChonCauHinhRepository.findById(3)).thenReturn(Optional.of(tuyChon(3, "Arancio Borealis")));
        when(tuyChonCauHinhRepository.existsByNhomTuyChonAndTenTuyChonAndMaTuyChonNot(1, "Blu Eleos", 3)).thenReturn(true);

        assertLoi(HttpStatus.CONFLICT, "Tùy chọn đã tồn tại",
                () -> adminService.suaTuyChon(3, requestHopLe(List.of(1))));
        khongLuuGi();
    }

    @Test
    void suaTuyChon_boXe1ThemXe3_xoaLienKetCuVaThemLienKetMoi() {
        TuyChonCauHinh t = tuyChon(3, "Arancio Borealis");
        when(tuyChonCauHinhRepository.findById(3)).thenReturn(Optional.of(t));
        when(tuyChonCauHinhRepository.existsByNhomTuyChonAndTenTuyChonAndMaTuyChonNot(1, "Blu Eleos", 3)).thenReturn(false);
        when(tuyChonCauHinhRepository.save(t)).thenReturn(t);
        XeTuyChonCauHinh xe1 = lienKet(1, 3);
        XeTuyChonCauHinh xe2 = lienKet(2, 3);
        when(xeTuyChonCauHinhRepository.findByTuyChonCauHinh_MaTuyChon(3)).thenReturn(List.of(xe1, xe2));
        when(xeRepository.findAllById(Set.of(3))).thenReturn(List.of(xe(3)));

        TuyChonAdminResponse ketQua = adminService.suaTuyChon(3, requestHopLe(List.of(2, 3)));

        assertEquals("Blu Eleos", t.getTenTuyChon());
        assertEquals(List.of(2, 3), ketQua.danhSachMaXe());

        @SuppressWarnings("unchecked")
        ArgumentCaptor<List<XeTuyChonCauHinh>> daXoa = ArgumentCaptor.forClass(List.class);
        verify(xeTuyChonCauHinhRepository).deleteAll(daXoa.capture());
        assertEquals(List.of(xe1), new ArrayList<>(daXoa.getValue()));

        @SuppressWarnings("unchecked")
        ArgumentCaptor<List<XeTuyChonCauHinh>> daThem = ArgumentCaptor.forClass(List.class);
        verify(xeTuyChonCauHinhRepository).saveAll(daThem.capture());
        assertEquals(1, daThem.getValue().size());
        assertEquals(Integer.valueOf(3), daThem.getValue().get(0).getXeTuyChonCauHinhId().getMaXe());
    }

    // ---------------- xoaTuyChon ----------------

    @Test
    void xoaTuyChon_dangDungTrongCauHinh_chuyenSangAnKhongXoaCung() {
        TuyChonCauHinh t = tuyChon(3, "Arancio Borealis");
        when(tuyChonCauHinhRepository.findById(3)).thenReturn(Optional.of(t));
        when(chiTietCauHinhRepository.demSoCauHinhDungTuyChon(3)).thenReturn(2L);

        XoaTuyChonResponse ketQua = adminService.xoaTuyChon(3);

        assertFalse(ketQua.daXoa());
        assertTrue(ketQua.message().contains("2 bản cấu hình"));
        assertEquals(TrangThaiTuyChonCauHinh.AN, t.getTrangThai());
        verify(tuyChonCauHinhRepository).save(t);
        verify(tuyChonCauHinhRepository, never()).delete(any());
        verify(xeTuyChonCauHinhRepository, never()).deleteByTuyChonCauHinh_MaTuyChon(anyInt());
    }

    @Test
    void xoaTuyChon_chuaDung_xoaLienKetRoiXoaTuyChon() {
        TuyChonCauHinh t = tuyChon(39, "Bianco Asopo");
        when(tuyChonCauHinhRepository.findById(39)).thenReturn(Optional.of(t));
        when(chiTietCauHinhRepository.demSoCauHinhDungTuyChon(39)).thenReturn(0L);

        XoaTuyChonResponse ketQua = adminService.xoaTuyChon(39);

        assertTrue(ketQua.daXoa());
        var thuTu = inOrder(xeTuyChonCauHinhRepository, tuyChonCauHinhRepository);
        thuTu.verify(xeTuyChonCauHinhRepository).deleteByTuyChonCauHinh_MaTuyChon(39);
        thuTu.verify(tuyChonCauHinhRepository).delete(t);
    }

    @Test
    void xoaTuyChon_maKhongTonTai_tra404() {
        when(tuyChonCauHinhRepository.findById(999)).thenReturn(Optional.empty());

        assertThrows(NotFoundException.class, () -> adminService.xoaTuyChon(999));
        verify(tuyChonCauHinhRepository, never()).delete(any());
    }

    // ---------------- getDanhSachTuyChon ----------------

    @Test
    void getDanhSachTuyChon_tatCaNhom_ganDungDanhSachXeChoTungTuyChon() {
        List<Object[]> capTuyChonXe = List.of(new Object[]{3, 1}, new Object[]{3, 2}, new Object[]{4, 1});
        when(xeTuyChonCauHinhRepository.findAllCapTuyChonXe()).thenReturn(capTuyChonXe);
        // 3 bản cấu hình: tùy chọn 3 nằm trong 2 bản, tùy chọn 4 trong 1 bản (đếm 1 lần cho cả danh sách)
        when(chiTietCauHinhRepository.findAllMaTuyChon()).thenReturn(List.of("[3,4,10]", "[3,13]", "[]"));
        when(tuyChonCauHinhRepository.findAllForAdmin(null))
                .thenReturn(List.of(tuyChon(3, "Arancio Borealis"), tuyChon(4, "Nero Noctis"), tuyChon(5, "Bianco")));

        List<TuyChonAdminResponse> ketQua = adminService.getDanhSachTuyChon(null);

        assertEquals(3, ketQua.size());
        assertEquals(List.of(1, 2), ketQua.get(0).danhSachMaXe());
        assertEquals(List.of(1), ketQua.get(1).danhSachMaXe());
        assertEquals(List.of(), ketQua.get(2).danhSachMaXe());
        assertEquals(2L, ketQua.get(0).soCauHinhDangDung());
        assertEquals(1L, ketQua.get(1).soCauHinhDangDung());
        assertEquals(0L, ketQua.get(2).soCauHinhDangDung());
        verify(tuyChonCauHinhRepository).findAllForAdmin(null);
        // không còn đếm từng tùy chọn bằng 1 truy vấn riêng
        verify(chiTietCauHinhRepository, never()).demSoCauHinhDungTuyChon(anyInt());
    }
}
