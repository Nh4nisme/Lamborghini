package com.lamborghini.service;

import com.lamborghini.dto.global.MessageResponse;
import com.lamborghini.dto.thongbao.response.ThongBaoResponse;
import com.lamborghini.dto.thongbao.response.ThongBaoSummaryResponse;
import com.lamborghini.entity.LichHen;
import com.lamborghini.entity.NhanVien;
import com.lamborghini.entity.TaiKhoan;
import com.lamborghini.entity.ThongBao;
import com.lamborghini.enums.LoaiThongBao;
import com.lamborghini.exception.NotFoundException;
import com.lamborghini.repository.LichHenRepository;
import com.lamborghini.repository.TaiKhoanRepository;
import com.lamborghini.repository.ThongBaoRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ThongBaoService {

    private static final DateTimeFormatter GIO_NGAY = DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy");
    private static final int NHAC_LICH_TRUOC_GIO = 24;

    private final ThongBaoRepository thongBaoRepository;
    private final LichHenRepository lichHenRepository;
    private final TaiKhoanRepository taiKhoanRepository;

    @Transactional(readOnly = true)
    public ThongBaoSummaryResponse getThongBaoCuaToi(Integer maTK) {
        List<ThongBaoResponse> danhSach = thongBaoRepository
                .findAllByTaiKhoanOrderByNgayTaoDesc(maTK)
                .stream()
                .map(this::toResponse)
                .toList();
        long chuaDoc = thongBaoRepository.countByTaiKhoan_MaTaiKhoanAndDaDocFalse(maTK);
        return new ThongBaoSummaryResponse(danhSach, chuaDoc);
    }

    @Transactional(readOnly = true)
    public long getSoLuongChuaDoc(Integer maTK) {
        return thongBaoRepository.countByTaiKhoan_MaTaiKhoanAndDaDocFalse(maTK);
    }

    @Transactional
    public ThongBaoResponse danhDauDaDoc(Integer maThongBao, Integer maTK) {
        ThongBao tb = thongBaoRepository.findByIdAndTaiKhoan(maThongBao, maTK)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy thông báo"));
        if (!tb.isDaDoc()) {
            tb.setDaDoc(true);
            thongBaoRepository.save(tb);
        }
        return toResponse(tb);
    }

    @Transactional
    public MessageResponse danhDauTatCaDaDoc(Integer maTK) {
        int updated = thongBaoRepository.markAllAsReadByTaiKhoan(maTK);
        return new MessageResponse("Đã đánh dấu đọc " + updated + " thông báo");
    }

    /**
     * Tự sinh thông báo chào mừng khi đăng ký tài khoản thành công.
     */
    @Transactional
    public void taoThongBaoDangKy(TaiKhoan taiKhoan) {
        if (taiKhoan == null) return;
        taoThongBao(
                taiKhoan,
                LoaiThongBao.DANG_KY,
                "Chào mừng " + taiKhoan.getHoTen() + " đến với Lamborghini! Tài khoản của bạn đã được đăng ký thành công.",
                null
        );
    }

    /**
     * Sinh thông báo khi khách hàng tạo yêu cầu / lịch hẹn mới.
     */
    @Transactional
    public void thongBaoTaoLichHen(LichHen lh) {
        TaiKhoan khach = timTaiKhoanKhach(lh);
        if (khach == null) return;
        String chiTiet = lh.getMoTaNgan() != null && !lh.getMoTaNgan().isBlank()
                ? " (" + lh.getMoTaNgan() + ")"
                : "";
        taoThongBao(
                khach,
                LoaiThongBao.TRANG_THAI_LICH_HEN,
                "Yêu cầu " + maYeuCau(lh) + chiTiet + " lúc " + formatThoiGian(lh) + " đã được tiếp nhận và đang chờ xác nhận.",
                lh
        );
    }

    /**
     * Sinh thông báo cho khách hàng khi Dealer xác nhận lịch hẹn.
     */
    @Transactional
    public void thongBaoXacNhanLichHen(LichHen lh, NhanVien dealer) {
        TaiKhoan khach = timTaiKhoanKhach(lh);
        if (khach == null) return;
        String tenDealer = dealer != null && dealer.getTaiKhoan() != null
                ? " bởi Dealer " + dealer.getTaiKhoan().getHoTen()
                : "";
        taoThongBao(
                khach,
                LoaiThongBao.TRANG_THAI_LICH_HEN,
                "Lịch hẹn " + maYeuCau(lh) + " lúc " + formatThoiGian(lh) + " đã được xác nhận" + tenDealer + ".",
                lh
        );
    }

    /**
     * Sinh thông báo cho khách hàng khi lịch hẹn bị từ chối.
     */
    @Transactional
    public void thongBaoTuChoiLichHen(LichHen lh, String lyDo) {
        TaiKhoan khach = timTaiKhoanKhach(lh);
        if (khach == null) return;
        String lyDoText = lyDo != null && !lyDo.isBlank() ? " Lý do: " + lyDo.trim() : "";
        taoThongBao(
                khach,
                LoaiThongBao.LICH_BI_TU_CHOI,
                "Lịch hẹn " + maYeuCau(lh) + " đã bị từ chối." + lyDoText,
                lh
        );
    }

    /**
     * Sinh thông báo khi khách hàng hủy lịch hẹn (cho khách và cho Dealer đang phụ trách nếu có).
     */
    @Transactional
    public void thongBaoHuyLichHen(LichHen lh) {
        TaiKhoan khach = timTaiKhoanKhach(lh);
        if (khach != null) {
            taoThongBao(
                    khach,
                    LoaiThongBao.TRANG_THAI_LICH_HEN,
                    "Bạn đã hủy lịch hẹn " + maYeuCau(lh) + ".",
                    lh
            );
        }
        TaiKhoan dealerTk = timTaiKhoanDealer(lh);
        if (dealerTk != null) {
            taoThongBao(
                    dealerTk,
                    LoaiThongBao.TRANG_THAI_LICH_HEN,
                    "Khách hàng " + lh.getHoTenLienHe() + " đã hủy lịch hẹn " + maYeuCau(lh) + " lúc " + formatThoiGian(lh) + ".",
                    lh
            );
        }
    }

    /**
     * Sinh thông báo khi khách hàng đổi thời gian lịch hẹn (cho khách và Dealer đang phụ trách nếu có).
     */
    @Transactional
    public void thongBaoDoiLichHen(LichHen lh) {
        String thoiGianMoi = formatThoiGian(lh);
        TaiKhoan khach = timTaiKhoanKhach(lh);
        if (khach != null) {
            taoThongBao(
                    khach,
                    LoaiThongBao.TRANG_THAI_LICH_HEN,
                    "Lịch hẹn " + maYeuCau(lh) + " đã được đổi sang " + thoiGianMoi + " và đang chờ xác nhận lại.",
                    lh
            );
        }
        TaiKhoan dealerTk = timTaiKhoanDealer(lh);
        if (dealerTk != null) {
            taoThongBao(
                    dealerTk,
                    LoaiThongBao.TRANG_THAI_LICH_HEN,
                    "Khách hàng " + lh.getHoTenLienHe() + " đã đổi lịch hẹn " + maYeuCau(lh) + " sang " + thoiGianMoi + ". Vui lòng xác nhận lại.",
                    lh
            );
        }
    }

    /**
     * Dealer mới nhận thông báo khi được Admin điều chuyển lịch hẹn.
     */
    @Transactional
    public void thongBaoDieuChuyenDealerMoi(LichHen lh, NhanVien dealerMoi) {
        if (dealerMoi == null || dealerMoi.getTaiKhoan() == null) return;
        taoThongBao(
                dealerMoi.getTaiKhoan(),
                LoaiThongBao.DIEU_CHUYEN,
                "Bạn được điều chuyển phụ trách lịch hẹn " + maYeuCau(lh)
                        + " lúc " + formatThoiGian(lh)
                        + " (Khách hàng: " + lh.getHoTenLienHe() + ").",
                lh
        );
    }

    /**
     * Dealer nhận thông báo phân công và khách hàng nhận thông báo đổi trạng thái khi Admin phân công Dealer.
     */
    @Transactional
    public void thongBaoPhanCongDealer(LichHen lh, NhanVien dealer) {
        if (dealer != null && dealer.getTaiKhoan() != null) {
            taoThongBao(
                    dealer.getTaiKhoan(),
                    LoaiThongBao.DIEU_CHUYEN,
                    "Bạn được phân công phụ trách lịch hẹn " + maYeuCau(lh)
                            + " lúc " + formatThoiGian(lh) + ".",
                    lh
            );
        }
        TaiKhoan khach = timTaiKhoanKhach(lh);
        if (khach != null) {
            String tenDealer = dealer != null && dealer.getTaiKhoan() != null
                    ? dealer.getTaiKhoan().getHoTen()
                    : "tư vấn viên";
            taoThongBao(
                    khach,
                    LoaiThongBao.TRANG_THAI_LICH_HEN,
                    "Lịch hẹn " + maYeuCau(lh) + " lúc " + formatThoiGian(lh)
                            + " đã được xác nhận và phân công cho Dealer " + tenDealer + ".",
                    lh
            );
        }
    }

    /**
     * Tự động kiểm tra và sinh thông báo nhắc lịch hẹn cho các lịch đã xác nhận sắp diễn ra trong 24 giờ tới.
     */
    @Scheduled(fixedRate = 60_000, initialDelay = 10_000)
    @Transactional
    public void nhacLichHenSapDienRa() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime horizon = now.plusHours(NHAC_LICH_TRUOC_GIO);
        LocalDateTime dedupSince = now.minusHours(NHAC_LICH_TRUOC_GIO);

        List<LichHen> sapDienRa = lichHenRepository.findLichSapDienRaDeNhac(now, horizon);
        for (LichHen lh : sapDienRa) {
            try {
                String ma = maYeuCau(lh);
                String thoiGian = formatThoiGian(lh);
                String tenShowroom = lh.getShowroom() != null ? lh.getShowroom().getTenShowroom() : "showroom";

                TaiKhoan khach = timTaiKhoanKhach(lh);
                if (khach != null && !daGuiNhacLichGanDay(khach.getMaTaiKhoan(), lh.getMaLichHen(), dedupSince)) {
                    taoThongBao(
                            khach,
                            LoaiThongBao.NHAC_LICH,
                            "Nhắc lịch hẹn: Bạn có lịch hẹn " + ma + " tại " + tenShowroom + " lúc " + thoiGian + ".",
                            lh
                    );
                }

                TaiKhoan dealerTk = timTaiKhoanDealer(lh);
                if (dealerTk != null && !daGuiNhacLichGanDay(dealerTk.getMaTaiKhoan(), lh.getMaLichHen(), dedupSince)) {
                    taoThongBao(
                            dealerTk,
                            LoaiThongBao.NHAC_LICH,
                            "Nhắc lịch hẹn: Lịch hẹn " + ma + " với khách hàng " + lh.getHoTenLienHe() + " sẽ diễn ra lúc " + thoiGian + ".",
                            lh
                    );
                }
            } catch (Exception ex) {
                log.error("Không thể tạo thông báo nhắc lịch cho lịch hẹn {}", lh.getMaLichHen(), ex);
            }
        }
    }

    private boolean daGuiNhacLichGanDay(Integer maTK, Integer maLichHen, LocalDateTime since) {
        return thongBaoRepository.existsByTaiKhoan_MaTaiKhoanAndLichHen_MaLichHenAndLoaiAndNgayTaoAfter(
                maTK, maLichHen, LoaiThongBao.NHAC_LICH, since
        );
    }

    private void taoThongBao(TaiKhoan taiKhoan, LoaiThongBao loai, String noiDung, LichHen lichHen) {
        ThongBao tb = new ThongBao();
        tb.setTaiKhoan(taiKhoan);
        tb.setLoai(loai);
        tb.setNoiDung(noiDung);
        tb.setDaDoc(false);
        tb.setNgayTao(LocalDateTime.now());
        tb.setLichHen(lichHen);
        thongBaoRepository.save(tb);
    }

    private TaiKhoan timTaiKhoanKhach(LichHen lh) {
        if (lh == null) return null;
        if (lh.getKhachHang() != null && lh.getKhachHang().getTaiKhoan() != null) {
            return lh.getKhachHang().getTaiKhoan();
        }
        if (lh.getEmailLienHe() != null && !lh.getEmailLienHe().isBlank()) {
            return taiKhoanRepository.findByEmailIgnoreCase(lh.getEmailLienHe().trim());
        }
        return null;
    }

    private TaiKhoan timTaiKhoanDealer(LichHen lh) {
        if (lh == null || lh.getNhanVien() == null) return null;
        return lh.getNhanVien().getTaiKhoan();
    }

    private String maYeuCau(LichHen lh) {
        return String.format("LH-%04d", lh.getMaLichHen());
    }

    private String formatThoiGian(LichHen lh) {
        return lh.getThoiGianHen() != null ? lh.getThoiGianHen().format(GIO_NGAY) : "";
    }

    private ThongBaoResponse toResponse(ThongBao tb) {
        LichHen lh = tb.getLichHen();
        Integer maLichHen = lh != null ? lh.getMaLichHen() : null;
        String maYeuCau = lh != null ? maYeuCau(lh) : null;
        return new ThongBaoResponse(
                tb.getMaThongBao(),
                tb.getLoai() != null ? tb.getLoai().name() : null,
                tb.getNoiDung(),
                tb.isDaDoc(),
                tb.getNgayTao(),
                maLichHen,
                maYeuCau
        );
    }
}
