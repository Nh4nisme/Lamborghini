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
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigInteger;
import java.util.*;
import java.util.stream.Collectors;

// UC029: admin quản lý tùy chọn cấu hình (màu sơn, mâm, nội thất, phanh, gói, lốp)
@Slf4j
@Service
@RequiredArgsConstructor
public class AdminTuyChonService {

    // Tên nhóm theo dữ liệu hiện có; nhóm mới phải thêm ở đây và ở frontend
    private static final Map<Integer, String> NHOM = Map.of(
            1, "Màu sơn ngoại thất", 2, "Mâm xe", 3, "Nội thất", 4, "Phanh", 5, "Gói tùy chọn", 6, "Lốp xe");

    private final TuyChonCauHinhRepository tuyChonRepository;
    private final XeTuyChonCauHinhRepository xeTuyChonRepository;
    private final XeRepository xeRepository;
    private final ChiTietCauHinhRepository chiTietCauHinhRepository;

    @Transactional(readOnly = true)
    public List<TuyChonAdminResponse> getDanhSach(Integer nhom) {
        Map<Integer, List<Integer>> xeTheoTuyChon = new HashMap<>();
        for (Object[] cap : xeTuyChonRepository.findAllCapTuyChonXe()) {
            xeTheoTuyChon.computeIfAbsent((Integer) cap[0], k -> new ArrayList<>()).add((Integer) cap[1]);
        }
        // shortcut: đếm cấu hình đang dùng từng tùy chọn bằng 1 query/tùy chọn (khoảng vài chục), gộp thành 1 query khi danh sách lớn
        return tuyChonRepository.findAllForAdmin(nhom).stream()
                .map(t -> toResponse(t, xeTheoTuyChon.getOrDefault(t.getMaTuyChon(), List.of())))
                .toList();
    }

    @Transactional
    public TuyChonAdminResponse them(TuyChonRequest req) {
        TuyChonCauHinh t = chuanHoa(req);
        if (tuyChonRepository.existsByNhomTuyChonAndTenTuyChon(t.getNhomTuyChon(), t.getTenTuyChon())) {
            throw daTonTai();
        }
        t = tuyChonRepository.save(t);
        return toResponse(t, capNhatXeApDung(t, req.danhSachMaXe()));
    }

    @Transactional
    public TuyChonAdminResponse sua(Integer maTuyChon, TuyChonRequest req) {
        TuyChonCauHinh t = timTuyChon(maTuyChon);
        TuyChonCauHinh moi = chuanHoa(req);
        // kiểm tra trùng trước khi sửa entity đang quản lý, tránh Hibernate flush bản sửa rồi vướng khóa duy nhất của DB
        if (tuyChonRepository.existsByNhomTuyChonAndTenTuyChonAndMaTuyChonNot(moi.getNhomTuyChon(), moi.getTenTuyChon(), maTuyChon)) {
            throw daTonTai();
        }
        t.setNhomTuyChon(moi.getNhomTuyChon());
        t.setTenNhomTuyChon(moi.getTenNhomTuyChon());
        t.setTenTuyChon(moi.getTenTuyChon());
        t.setThuocTinhPhu(moi.getThuocTinhPhu());
        t.setHinhAnh(moi.getHinhAnh());
        t.setGiaCongThem(moi.getGiaCongThem());
        t.setTrangThai(moi.getTrangThai());
        t = tuyChonRepository.save(t);
        return toResponse(t, capNhatXeApDung(t, req.danhSachMaXe()));
    }

    // Tùy chọn đã nằm trong bản cấu hình nào thì không xóa cứng mà chuyển sang AN (ẩn)
    @Transactional
    public XoaTuyChonResponse xoa(Integer maTuyChon) {
        TuyChonCauHinh t = timTuyChon(maTuyChon);
        long dangDung = chiTietCauHinhRepository.demSoCauHinhDungTuyChon(maTuyChon);

        if (dangDung > 0) {
            t.setTrangThai(TrangThaiTuyChonCauHinh.AN);
            tuyChonRepository.save(t);
            log.info("Tùy chọn {} đang dùng trong {} cấu hình nên chuyển sang AN", maTuyChon, dangDung);
            return new XoaTuyChonResponse(false,
                    "Tùy chọn đã nằm trong " + dangDung + " bản cấu hình nên được chuyển sang trạng thái ẩn thay vì xóa.");
        }

        xeTuyChonRepository.deleteByTuyChonCauHinh_MaTuyChon(maTuyChon);
        tuyChonRepository.delete(t);
        return new XoaTuyChonResponse(true, "Đã xóa tùy chọn.");
    }

    private TuyChonCauHinh timTuyChon(Integer maTuyChon) {
        return tuyChonRepository.findById(maTuyChon)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy tùy chọn có id là: " + maTuyChon));
    }

    private ResponseStatusException daTonTai() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "Tùy chọn đã tồn tại");
    }

    private ResponseStatusException loi(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    // Kiểm tra dữ liệu gửi lên rồi dựng entity mới (chưa lưu)
    private TuyChonCauHinh chuanHoa(TuyChonRequest req) {
        if (req == null || req.nhomTuyChon() == null || !NHOM.containsKey(req.nhomTuyChon())) {
            throw loi("Nhóm tùy chọn không hợp lệ");
        }
        String ten = req.tenTuyChon() == null ? "" : req.tenTuyChon().trim();
        if (ten.isEmpty() || ten.length() > 150) throw loi("Tên tùy chọn là bắt buộc, tối đa 150 ký tự");

        String hinh = req.hinhAnh() == null ? "" : req.hinhAnh().trim();
        if (hinh.isEmpty() || hinh.length() > 255) throw loi("Hình ảnh là bắt buộc, tối đa 255 ký tự");

        String phu = req.thuocTinhPhu() == null ? "" : req.thuocTinhPhu().trim();
        if (phu.length() > 150) throw loi("Thuộc tính phụ tối đa 150 ký tự");

        if (req.giaCongThem() == null || req.giaCongThem().compareTo(BigInteger.ZERO) < 0) {
            throw loi("Giá cộng thêm phải lớn hơn hoặc bằng 0");
        }

        TuyChonCauHinh t = new TuyChonCauHinh();
        t.setNhomTuyChon(req.nhomTuyChon());
        t.setTenNhomTuyChon(NHOM.get(req.nhomTuyChon()));
        t.setTenTuyChon(ten);
        t.setThuocTinhPhu(phu.isEmpty() ? null : phu);
        t.setHinhAnh(hinh);
        t.setGiaCongThem(req.giaCongThem());
        t.setTrangThai(req.trangThai() != null ? req.trangThai() : TrangThaiTuyChonCauHinh.HIEN_THI);
        return t;
    }

    // Đồng bộ liên kết xe_tuy_chon_cau_hinh theo danh sách xe gửi lên, trả về danh sách xe sau cập nhật
    private List<Integer> capNhatXeApDung(TuyChonCauHinh t, List<Integer> maXeMoi) {
        Set<Integer> moi = maXeMoi == null ? Set.of() : new TreeSet<>(maXeMoi);
        List<XeTuyChonCauHinh> hienTai = xeTuyChonRepository.findByTuyChonCauHinh_MaTuyChon(t.getMaTuyChon());
        Set<Integer> daCo = hienTai.stream().map(l -> l.getXeTuyChonCauHinhId().getMaXe()).collect(Collectors.toSet());

        xeTuyChonRepository.deleteAll(hienTai.stream().filter(l -> !moi.contains(l.getXeTuyChonCauHinhId().getMaXe())).toList());

        Set<Integer> canThem = new TreeSet<>(moi);
        canThem.removeAll(daCo);
        List<Xe> danhSachXe = xeRepository.findAllById(canThem);
        if (danhSachXe.size() != canThem.size()) throw loi("Có xe không tồn tại trong hệ thống");

        xeTuyChonRepository.saveAll(danhSachXe.stream().map(xe -> {
            XeTuyChonCauHinhId id = new XeTuyChonCauHinhId();
            id.setMaXe(xe.getMaXe());
            id.setMaTuyChon(t.getMaTuyChon());
            XeTuyChonCauHinh lienKet = new XeTuyChonCauHinh();
            lienKet.setXeTuyChonCauHinhId(id);
            lienKet.setXe(xe);
            lienKet.setTuyChonCauHinh(t);
            return lienKet;
        }).toList());

        return new ArrayList<>(moi);
    }

    private TuyChonAdminResponse toResponse(TuyChonCauHinh t, List<Integer> danhSachMaXe) {
        return new TuyChonAdminResponse(
                t.getMaTuyChon(), t.getNhomTuyChon(), t.getTenNhomTuyChon(), t.getTenTuyChon(), t.getThuocTinhPhu(),
                t.getHinhAnh(), t.getGiaCongThem(), t.getTrangThai(), danhSachMaXe,
                chiTietCauHinhRepository.demSoCauHinhDungTuyChon(t.getMaTuyChon()));
    }
}
