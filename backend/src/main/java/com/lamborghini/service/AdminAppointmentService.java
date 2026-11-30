package com.lamborghini.service;

import com.lamborghini.dto.admin.lichhen.response.AdminAppointmentDetailResponse;
import com.lamborghini.dto.admin.lichhen.response.DealerPhuTrachResponse;
import com.lamborghini.dto.admin.lichhen.response.LichSuDieuChuyenResponse;
import com.lamborghini.entity.*;
import com.lamborghini.exception.NotFoundException;
import com.lamborghini.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminAppointmentService {

    private final LichHenRepository lichHenRepository;
    private final YeuCauDieuChuyenRepository yeuCauDieuChuyenRepository;
    private final QuanTriVienYeuCauDieuChuyenRepository quanTriVienYeuCauDieuChuyenRepository;

    // UC036: admin xem chi tiết yêu cầu (Dealer đang xử lý + lịch sử điều chuyển)
    @Transactional(readOnly = true)
    public AdminAppointmentDetailResponse getChiTietYeuCau(Integer maLichHen) {
        LichHen lh = timLichHen(maLichHen);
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
