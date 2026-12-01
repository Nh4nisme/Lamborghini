package com.lamborghini.service;

import com.lamborghini.dto.admin.lichhen.request.DieuChuyenRequest;
import com.lamborghini.dto.admin.lichhen.response.AdminAppointmentDetailResponse;
import com.lamborghini.dto.admin.lichhen.response.AdminAppointmentListItem;
import com.lamborghini.dto.admin.lichhen.response.DealerPhuTrachResponse;
import com.lamborghini.dto.admin.lichhen.response.LichSuDieuChuyenResponse;
import com.lamborghini.entity.*;
import com.lamborghini.enums.LoaiThongBao;
import com.lamborghini.enums.TrangThaiLichHen;
import com.lamborghini.enums.TrangThaiYeuCauDieuChuyen;
import com.lamborghini.exception.NotFoundException;
import com.lamborghini.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminAppointmentService {

    private final LichHenRepository lichHenRepository;
    private final NhanVienRepository nhanVienRepository;
    private final QuanTriVienRepository quanTriVienRepository;
    private final YeuCauDieuChuyenRepository yeuCauDieuChuyenRepository;
    private final QuanTriVienYeuCauDieuChuyenRepository quanTriVienYeuCauDieuChuyenRepository;
    private final ThongBaoRepository thongBaoRepository;

    private static final DateTimeFormatter GIO_NGAY = DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy");

    // UC035: danh sách toàn bộ yêu cầu/lịch hẹn, sắp theo mã tăng dần
    // shortcut: trả hết một lần, chưa phân trang; thêm Pageable khi số lịch hẹn lên vài nghìn
    @Transactional(readOnly = true)
    public List<AdminAppointmentListItem> getDanhSachYeuCau() {
        return lichHenRepository.findAllForAdmin().stream()
                .map(lh -> new AdminAppointmentListItem(
                        lh.getMaLichHen(),
                        maYeuCau(lh),
                        lh.getLoaiLichHen() != null ? lh.getLoaiLichHen().name() : null,
                        lh.getTrangThaiLichHen() != null ? lh.getTrangThaiLichHen().name() : null,
                        lh.getThoiGianHen(),
                        lh.getNgayTao(),
                        lh.getHoTenLienHe(),
                        lh.getXe().getTenPhienBan(),
                        lh.getShowroom().getMaShowroom(),
                        lh.getShowroom().getTenShowroom(),
                        lh.getNhanVien() != null ? lh.getNhanVien().getMaNV() : null,
                        lh.getNhanVien() != null ? lh.getNhanVien().getTaiKhoan().getHoTen() : null))
                .toList();
    }

    // UC036: admin xem chi tiết yêu cầu (Dealer đang xử lý + lịch sử điều chuyển)
    @Transactional(readOnly = true)
    public AdminAppointmentDetailResponse getChiTietYeuCau(Integer maLichHen) {
        LichHen lh = timLichHen(maLichHen);
        return chuyenThanhChiTiet(lh);
    }

    // UC037: admin chủ động điều chuyển yêu cầu sang Dealer khác
    @Transactional
    public AdminAppointmentDetailResponse dieuChuyen(Integer maLichHen, DieuChuyenRequest req, Integer maTK) {
        if (req == null || req.maNvMoi() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng chọn Dealer nhận yêu cầu");
        }
        String lyDo = req.lyDo() == null ? "" : req.lyDo().trim();
        if (lyDo.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Lý do điều chuyển không được để trống");
        }
        if (lyDo.length() > 500) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Lý do điều chuyển tối đa 500 ký tự");
        }

        LichHen lh = timLichHen(maLichHen);

        // Chỉ điều chuyển yêu cầu chưa hoàn tất
        if (lh.getTrangThaiLichHen() != TrangThaiLichHen.CHO_XAC_NHAN
                && lh.getTrangThaiLichHen() != TrangThaiLichHen.DA_XAC_NHAN) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Chỉ có thể điều chuyển yêu cầu đang chờ xác nhận hoặc đã xác nhận");
        }

        NhanVien dealerMoi = nhanVienRepository.findById(req.maNvMoi())
                .orElseThrow(() -> new NotFoundException("Không tìm thấy Dealer có id là: " + req.maNvMoi()));
        NhanVien dealerCu = lh.getNhanVien();

        if (dealerCu != null && dealerCu.getMaNV().equals(dealerMoi.getMaNV())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Yêu cầu đang do Dealer này xử lý");
        }

        // DB có khóa ngoại kép (ma_nv, ma_showroom): Dealer mới phải cùng showroom với yêu cầu
        if (!dealerMoi.getShowroom().getMaShowroom().equals(lh.getShowroom().getMaShowroom())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Dealer mới phải thuộc cùng showroom với yêu cầu");
        }

        // Quyền chỉ xét theo vai_tro = ADMIN. Nếu admin chưa có dòng quan_tri_vien thì vẫn điều chuyển được,
        // chỉ không ghi được dòng nhật ký "admin nào xử lý" (khóa ngoại ma_qt bắt buộc).
        QuanTriVien admin = quanTriVienRepository.findByTaiKhoan_MaTaiKhoan(maTK).orElse(null);

        // Ghi lịch sử: dùng yêu cầu đang chờ xử lý của Dealer nếu có, nếu không thì admin tự tạo bản ghi
        YeuCauDieuChuyen yeuCau = yeuCauDieuChuyenRepository
                .findFirstByLichHen_MaLichHenAndTrangThai(maLichHen, TrangThaiYeuCauDieuChuyen.CHO_XU_LY)
                .orElse(null);

        if (yeuCau != null) {
            if (yeuCau.getNhanVienTuChoi().getMaNV().equals(dealerMoi.getMaNV())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Dealer mới phải khác Dealer đã xin điều chuyển yêu cầu này");
            }
        } else if (dealerCu != null) {
            yeuCau = new YeuCauDieuChuyen();
            yeuCau.setLichHen(lh);
            yeuCau.setNhanVienTuChoi(dealerCu);
            yeuCau.setNoiDungDieuChuyen(lyDo);
        } else {
            log.info("Lịch hẹn {} chưa có Dealer nên chỉ gán Dealer {}, không ghi lịch sử điều chuyển", maLichHen, dealerMoi.getMaNV());
        }

        if (yeuCau != null) {
            yeuCau.setTrangThai(TrangThaiYeuCauDieuChuyen.DA_DIEU_CHUYEN);
            yeuCau.setNhanVienThayThe(dealerMoi);
            yeuCau = yeuCauDieuChuyenRepository.save(yeuCau);

            if (admin != null) {
                QuanTriVienYeuCauDieuChuyenId id = new QuanTriVienYeuCauDieuChuyenId();
                id.setMaQT(admin.getMaQT());
                id.setMaYeuCauDieuChuyen(yeuCau.getMaYeuCauDieuChuyen());

                QuanTriVienYeuCauDieuChuyen nhatKy = new QuanTriVienYeuCauDieuChuyen();
                nhatKy.setId(id);
                nhatKy.setQuanTriVien(admin);
                nhatKy.setYeuCauDieuChuyen(yeuCau);
                nhatKy.setLyDo(lyDo);
                nhatKy.setNgayDieuChuyen(LocalDate.now());
                quanTriVienYeuCauDieuChuyenRepository.save(nhatKy);
            }
        }

        // Dealer cũ không còn phụ trách, Dealer mới nhận lịch
        lh.setNhanVien(dealerMoi);
        lichHenRepository.save(lh);

        // Thông báo cho Dealer mới
        ThongBao thongBao = new ThongBao();
        thongBao.setTaiKhoan(dealerMoi.getTaiKhoan());
        thongBao.setLoai(LoaiThongBao.DIEU_CHUYEN);
        thongBao.setNoiDung("Bạn được phân công phụ trách lịch hẹn " + maYeuCau(lh)
                + " lúc " + lh.getThoiGianHen().format(GIO_NGAY) + ".");
        thongBao.setDaDoc(false);
        thongBao.setNgayTao(LocalDateTime.now());
        thongBao.setLichHen(lh);
        thongBaoRepository.save(thongBao);

        return chuyenThanhChiTiet(lh);
    }

    private LichHen timLichHen(Integer maLichHen) {
        LichHen lh = lichHenRepository.findByIdWithDetails(maLichHen);
        if (lh == null) {
            throw new NotFoundException("Không tìm thấy lịch hẹn có id là: " + maLichHen);
        }
        return lh;
    }

    private String maYeuCau(LichHen lh) {
        return String.format("LH-%04d", lh.getMaLichHen());
    }

    private AdminAppointmentDetailResponse chuyenThanhChiTiet(LichHen lh) {
        NhanVien nv = lh.getNhanVien();
        DealerPhuTrachResponse dealer = nv == null ? null : new DealerPhuTrachResponse(
                nv.getMaNV(),
                nv.getTaiKhoan().getMaTaiKhoan(),
                nv.getTaiKhoan().getHoTen(),
                nv.getTaiKhoan().getEmail(),
                nv.getTaiKhoan().getSdt());

        List<LichSuDieuChuyenResponse> lichSu = new ArrayList<>();
        for (YeuCauDieuChuyen yc : yeuCauDieuChuyenRepository.findLichSuTheoLichHen(lh.getMaLichHen())) {
            String dealerCu = yc.getNhanVienTuChoi().getTaiKhoan().getHoTen();
            String dealerMoi = yc.getNhanVienThayThe() != null ? yc.getNhanVienThayThe().getTaiKhoan().getHoTen() : null;
            List<QuanTriVienYeuCauDieuChuyen> nhatKy =
                    quanTriVienYeuCauDieuChuyenRepository.findTheoYeuCau(yc.getMaYeuCauDieuChuyen());

            if (nhatKy.isEmpty()) {
                lichSu.add(new LichSuDieuChuyenResponse(yc.getMaYeuCauDieuChuyen(), yc.getNoiDungDieuChuyen(),
                        yc.getTrangThai().name(), dealerCu, dealerMoi, null, null, null));
            }
            for (QuanTriVienYeuCauDieuChuyen n : nhatKy) {
                lichSu.add(new LichSuDieuChuyenResponse(yc.getMaYeuCauDieuChuyen(), yc.getNoiDungDieuChuyen(),
                        yc.getTrangThai().name(), dealerCu, dealerMoi,
                        n.getQuanTriVien().getTaiKhoan().getHoTen(), n.getLyDo(), n.getNgayDieuChuyen()));
            }
        }

        return new AdminAppointmentDetailResponse(
                lh.getMaLichHen(),
                maYeuCau(lh),
                lh.getLoaiLichHen() != null ? lh.getLoaiLichHen().name() : null,
                lh.getTrangThaiLichHen() != null ? lh.getTrangThaiLichHen().name() : null,
                lh.getNgayTao(),
                lh.getThoiGianHen(),
                lh.getHoTenLienHe(),
                lh.getSdtLienHe(),
                lh.getEmailLienHe(),
                lh.getXe().getMaXe(),
                lh.getXe().getTenPhienBan(),
                lh.getShowroom().getMaShowroom(),
                lh.getShowroom().getTenShowroom(),
                lh.getGhiChu(),
                lh.getLyDoTuChoi(),
                dealer,
                lichSu
        );
    }
}
