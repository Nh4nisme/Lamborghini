package com.lamborghini.service;

import com.lamborghini.dto.customer.lichhen.request.AppointmentRequest;
import com.lamborghini.dto.customer.lichhen.response.AppointmentListDTO;
import com.lamborghini.dto.customer.lichhen.response.AppointmentResponse;
import com.lamborghini.dto.customer.lichhen.response.CauHinhLichHen;
import com.lamborghini.dto.dealer.lichhen.response.DealerAppointmentListDTO;
import com.lamborghini.dto.dealer.lichhen.response.DealerCustomerDTO;
import com.lamborghini.dto.dealer.lichhen.response.KhachHangLichHen;
import com.lamborghini.dto.lichhen.request.RescheduleAppointmentRequest;
import com.lamborghini.dto.lichhen.response.*;
import com.lamborghini.dto.dealer.lichhen.request.RejectAppointmentRequest;
import com.lamborghini.entity.*;
import com.lamborghini.enums.LoaiLichHen;
import com.lamborghini.enums.TrangThaiLichHen;
import com.lamborghini.exception.BadRequestException;
import com.lamborghini.exception.ForbiddenException;
import com.lamborghini.exception.NotFoundException;
import com.lamborghini.exception.UnauthorizedException;
import com.lamborghini.repository.*;
import com.lamborghini.service.authentication.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AppointmentService {
    private final LichHenRepository lichHenRepository;
    private final ShowroomRepository showroomRepository;
    private final XeRepository xeRepository;
    private final EmailService emailService;
    private final KhachHangRepository khachHangRepository;
    private final CauHinhRepository cauHinhRepository;
    private final TaiKhoanRepository taiKhoanRepository;
    private final NhanVienRepository nhanVienRepository;
    private final ThongBaoService thongBaoService;

    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");

    // UC008: đặt lịch lái thử hoặc tư vấn có gửi mail


    public AppointmentResponse datLich(AppointmentRequest request, Integer maTK) {


        Showroom showroom = showroomRepository.findById(request.maShowroom()).orElseThrow(() -> new NotFoundException("Không tìm thấy showroom có id là: " + request.maShowroom()));

        Xe xe = xeRepository.findById(request.maXe()).orElseThrow(() -> new NotFoundException("Không tìm thấy xe có id là: " + request.maXe()));
        String tenXe = xe.getTenPhienBan();

        KhachHang khachHang = khachHangRepository.findByTaiKhoan_MaTaiKhoan(maTK);

        String email = request.emailLienHe().trim();

        LichHen lh = new LichHen();
        lh.setLoaiLichHen(request.loaiLichHen());
        lh.setThoiGianHen(request.thoiGianHen());
        lh.setGhiChu(request.ghiChu());
        lh.setTrangThaiLichHen(TrangThaiLichHen.CHO_XAC_NHAN);
        lh.setNgayTao(LocalDateTime.now());
        lh.setHoTenLienHe(request.hoTenLienHe().trim());
        lh.setSdtLienHe(request.sdtLienHe().trim());
        lh.setEmailLienHe(email);
        lh.setShowroom(showroom);
        lh.setKhachHang(khachHang);
        lh.setXe(xe);
        if (request.maCauHinh() != null) {
            CauHinh cauHinh = cauHinhRepository.findById(request.maCauHinh())
                    .orElseThrow(() -> new NotFoundException("Không tìm thấy cấu hình có id là: " + request.maCauHinh()));
            lh.setCauHinh(cauHinh);
        }
        String moTaNgan = "";
        if (request.loaiLichHen().equals(LoaiLichHen.LAI_THU)) {
            moTaNgan = "Trải nghiệm " + tenXe;
        } else if (request.loaiLichHen().equals(LoaiLichHen.TU_VAN)) {
            moTaNgan = "Tư vấn " + tenXe;
        } else {
            moTaNgan = "Tư vấn & trải nghiệm " + tenXe;
        }
        lh.setMoTaNgan(moTaNgan);
        lichHenRepository.save(lh);
        thongBaoService.thongBaoTaoLichHen(lh);

        String maYeuCau = String.format("LH-%04d", lh.getMaLichHen());

        emailService.guiXacNhanLichHen(new EmailXacNhan(email, lh.getHoTenLienHe(), maYeuCau, request.loaiLichHen().name(), showroom.getTenShowroom(), tenXe, request.thoiGianHen()));
        return new AppointmentResponse(lh.getMaLichHen(), maYeuCau, TrangThaiLichHen.CHO_XAC_NHAN.name(),
                "Chúng tôi đã nhận yêu cầu và gửi email xác nhận tới " + email);


    }

    // UC012: lịch hẹn của chính khách đang đăng nhập (khớp theo tài khoản, lịch đặt lúc chưa đăng nhập thì khớp theo email)
    @Transactional(readOnly = true)
    public List<AppointmentListDTO> getMyAppointments(Integer maTK) {
        TaiKhoan tk = timTaiKhoan(maTK);

        return lichHenRepository.findLichCuaKhach(tk.getMaTaiKhoan(), tk.getEmail()).stream().map(lh -> new AppointmentListDTO(
                lh.getMaLichHen(),
                maYeuCau(lh),
                tieuDe(lh),
                lh.getThoiGianHen(),
                lh.getThoiGianHen().format(TIME_FORMATTER),
                lh.getThoiGianHen().plusHours(1).format(TIME_FORMATTER),
                lh.getTrangThaiLichHen().name(),
                lh.getShowroom().getTenShowroom(),
                lh.getNhanVien() != null ? lh.getNhanVien().getTaiKhoan().getHoTen() : null,
                lh.getLoaiLichHen() != null ? lh.getLoaiLichHen().name() : null,
                lh.getMoTaNgan(),
                lh.getXe() != null ? lh.getXe().getTenPhienBan() : null
        )).collect(Collectors.toList());
    }

    // UC012: khách chỉ xem được lịch hẹn của chính mình
    @Transactional(readOnly = true)
    public AppointmentDetailDTO getMyAppointmentDetail(Integer id, Integer maTK) {
        return chuyenThanhChiTiet(timLichCuaKhach(id, maTK));
    }

    // UC017: Dealer thấy lịch do mình phụ trách + lịch chưa ai nhận của showroom mình
    @Transactional(readOnly = true)
    public List<DealerAppointmentListDTO> getDealerAppointments(Integer maTK) {
        NhanVien nv = timDealer(maTK);

        return lichHenRepository.findLichCuaDealer(nv.getMaNV(), nv.getShowroom().getMaShowroom()).stream()
                .map(lh -> new DealerAppointmentListDTO(
                        lh.getMaLichHen(),
                        maYeuCau(lh),
                        lh.getHoTenLienHe(),
                        tieuDe(lh),
                        lh.getThoiGianHen(),
                        lh.getThoiGianHen().format(TIME_FORMATTER),
                        lh.getTrangThaiLichHen().name()
                )).collect(Collectors.toList());
    }

    // UC018: chi tiết lịch hẹn, chỉ trong phạm vi Dealer được thấy
    @Transactional(readOnly = true)
    public AppointmentDetailDTO getDealerAppointmentDetail(Integer id, Integer maTK) {
        return chuyenThanhChiTiet(timLichCuaDealer(id, timDealer(maTK)));
    }

    // UC020: khách hàng có lịch hẹn trong phạm vi Dealer được thấy (không lặp theo email)
    @Transactional(readOnly = true)
    public List<DealerCustomerDTO> getDealerCustomers(Integer maTK) {
        NhanVien nv = timDealer(maTK);
        Map<String, DealerCustomerDTO> customerMap = new LinkedHashMap<>();

        for (LichHen lh : lichHenRepository.findLichCuaDealer(nv.getMaNV(), nv.getShowroom().getMaShowroom())) {
            String email = lh.getEmailLienHe();
            if (email == null || customerMap.containsKey(email)) continue;

            // khách đặt lịch khi chưa đăng nhập thì không có tài khoản
            Integer maTaiKhoan = lh.getKhachHang() != null && lh.getKhachHang().getTaiKhoan() != null
                    ? lh.getKhachHang().getTaiKhoan().getMaTaiKhoan()
                    : null;

            customerMap.put(email, new DealerCustomerDTO(
                    maTaiKhoan,
                    maTaiKhoan != null ? String.format("KH%06d", maTaiKhoan) : "Khách vãng lai",
                    lh.getHoTenLienHe(),
                    email,
                    lh.getSdtLienHe(),
                    lh.getXe().getDongXe() != null ? lh.getXe().getDongXe().getTenDongXe() : lh.getXe().getTenPhienBan(),
                    lh.getThoiGianHen()
            ));
        }
        return new ArrayList<>(customerMap.values());
    }

    // UC012: khách chỉ hủy được lịch sắp tới (đang chờ hoặc đã xác nhận) của chính mình
    @Transactional
    public AppointmentDetailDTO cancelAppointment(Integer id, Integer maTK) {
        LichHen lh = timLichCuaKhach(id, maTK);

        if (!dangHieuLuc(lh)) {
            throw new BadRequestException("Chỉ hủy được lịch hẹn đang chờ hoặc đã xác nhận");
        }
        if (!lh.getThoiGianHen().isAfter(LocalDateTime.now())) {
            throw new BadRequestException("Lịch hẹn đã qua, không thể hủy");
        }

        lh.setTrangThaiLichHen(TrangThaiLichHen.HUY);
        lichHenRepository.save(lh);
        thongBaoService.thongBaoHuyLichHen(lh);
        return chuyenThanhChiTiet(lh);
    }

    // UC012: khách đổi lịch hẹn của chính mình, chậm nhất 24 giờ trước giờ hẹn hiện tại.
    // Đổi xong lịch quay về CHO_XAC_NHAN để Dealer xác nhận lại; Dealer đang phụ trách (nếu có) giữ nguyên.
    @Transactional
    public AppointmentDetailDTO rescheduleAppointment(Integer id, RescheduleAppointmentRequest request, Integer maTK) {
        LichHen lh = timLichCuaKhach(id, maTK);

        if (!dangHieuLuc(lh)) {
            throw new BadRequestException("Chỉ đổi được lịch hẹn đang chờ hoặc đã xác nhận");
        }
        if (lh.getThoiGianHen().isBefore(LocalDateTime.now().plusHours(24))) {
            throw new BadRequestException("Chỉ đổi được lịch trước giờ hẹn ít nhất 24 giờ");
        }

        LocalDateTime thoiGianMoi = request != null ? request.thoiGianHen() : null;
        if (thoiGianMoi == null) {
            throw new BadRequestException("Vui lòng chọn ngày giờ hẹn mới");
        }
        // Giống form đặt lịch: ngày hẹn mới phải từ ngày mai trở đi
        if (!thoiGianMoi.toLocalDate().isAfter(LocalDate.now())) {
            throw new BadRequestException("Ngày hẹn mới phải từ ngày mai trở đi");
        }
        if (thoiGianMoi.equals(lh.getThoiGianHen())) {
            throw new BadRequestException("Thời gian mới trùng với lịch hiện tại");
        }

        lh.setThoiGianHen(thoiGianMoi);
        lh.setTrangThaiLichHen(TrangThaiLichHen.CHO_XAC_NHAN);
        lichHenRepository.save(lh);
        thongBaoService.thongBaoDoiLichHen(lh);
        return chuyenThanhChiTiet(lh);
    }

    // UC019: Dealer xác nhận lịch hẹn, ghi nhận Dealer tiếp nhận (ma_nv)
    @Transactional
    public AppointmentDetailDTO confirmAppointment(Integer id, Integer maTK) {
        NhanVien nv = timDealer(maTK);
        LichHen lh = timLichCuaDealer(id, nv);

        if (lh.getTrangThaiLichHen() != TrangThaiLichHen.CHO_XAC_NHAN) {
            throw new BadRequestException("Lịch hẹn đã được xử lý");
        }

        lh.setNhanVien(nv);
        lh.setTrangThaiLichHen(TrangThaiLichHen.DA_XAC_NHAN);
        lichHenRepository.save(lh);
        thongBaoService.thongBaoXacNhanLichHen(lh, nv);
        return chuyenThanhChiTiet(lh);
    }

    // UC019: Dealer từ chối lịch hẹn, bắt buộc nhập lý do
    @Transactional
    public AppointmentDetailDTO rejectAppointment(Integer id, RejectAppointmentRequest request, Integer maTK) {
        NhanVien nv = timDealer(maTK);
        LichHen lh = timLichCuaDealer(id, nv);

        if (lh.getTrangThaiLichHen() != TrangThaiLichHen.CHO_XAC_NHAN) {
            throw new BadRequestException("Lịch hẹn đã được xử lý");
        }

        String lyDo = request != null && request.lyDoTuChoi() != null ? request.lyDoTuChoi().trim() : "";
        if (lyDo.isEmpty()) {
            throw new BadRequestException("Vui lòng nhập lý do từ chối");
        }

        lh.setNhanVien(nv);
        lh.setTrangThaiLichHen(TrangThaiLichHen.TU_CHOI);
        lh.setLyDoTuChoi(lyDo);
        lichHenRepository.save(lh);
        thongBaoService.thongBaoTuChoiLichHen(lh, lyDo);
        return chuyenThanhChiTiet(lh);
    }

    // Dealer chỉ xem được tài khoản của khách có lịch hẹn trong phạm vi của mình (danh sách UC020)
    @Transactional(readOnly = true)
    public void kiemTraDealerXemKhach(Integer maTaiKhoanKhach, Integer maTKDealer) {
        NhanVien nv = timDealer(maTKDealer);
        long soLich = lichHenRepository.demLichCuaKhachTrongPhamViDealer(
                maTaiKhoanKhach, nv.getMaNV(), nv.getShowroom().getMaShowroom());
        if (soLich == 0) {
            throw new ForbiddenException("Bạn chỉ xem được hồ sơ khách hàng của mình");
        }
    }

    //UC020: danh sách khách hàng theo mã Dealer, chỉ cho chính Dealer đó xem
    public List<KhachHangLichHen> getDanhSachKhachHangCuaDealer(Integer maNV, Integer maTK) {
        if (!timDealer(maTK).getMaNV().equals(maNV)) {
            throw new ForbiddenException("Bạn chỉ xem được khách hàng của chính mình");
        }
        return lichHenRepository.getDanhSachKhachHangCuaDealer(maNV);
    }

    // ---------------- hàm dùng chung ----------------

    private TaiKhoan timTaiKhoan(Integer maTK) {
        return taiKhoanRepository.findById(maTK)
                .orElseThrow(() -> new UnauthorizedException("Không tìm thấy tài khoản đang đăng nhập"));
    }

    // Dealer đang đăng nhập phải là nhân viên của một showroom
    private NhanVien timDealer(Integer maTK) {
        NhanVien nv = nhanVienRepository.findByTaiKhoan_MaTaiKhoan(maTK);
        if (nv == null) {
            throw new ForbiddenException("Tài khoản chưa được gán vào showroom nào");
        }
        return nv;
    }

    private LichHen timLich(Integer id) {
        return lichHenRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy lịch hẹn có id là: " + id));
    }

    private LichHen timLichCuaKhach(Integer id, Integer maTK) {
        LichHen lh = timLich(id);
        if (!laLichCuaKhach(lh, timTaiKhoan(maTK))) {
            throw new ForbiddenException("Bạn không có quyền xem lịch hẹn này");
        }
        return lh;
    }

    //Son - UC012: lịch có ma_kh thì so theo tài khoản (đổi email vẫn thấy lịch cũ);
    // lịch đặt lúc chưa đăng nhập (không có ma_kh) thì so theo email liên hệ
    private boolean laLichCuaKhach(LichHen lh, TaiKhoan tk) {
        if (lh.getKhachHang() != null) {
            TaiKhoan chuLich = lh.getKhachHang().getTaiKhoan();
            return chuLich != null && tk.getMaTaiKhoan().equals(chuLich.getMaTaiKhoan());
        }
        return tk.getEmail().equalsIgnoreCase(lh.getEmailLienHe());
    }

    // Cùng phạm vi với danh sách: lịch của chính Dealer, hoặc chưa ai nhận và thuộc showroom của Dealer
    private LichHen timLichCuaDealer(Integer id, NhanVien nv) {
        LichHen lh = timLich(id);
        boolean cuaMinh = lh.getNhanVien() != null && lh.getNhanVien().getMaNV().equals(nv.getMaNV());
        boolean chuaAiNhan = lh.getNhanVien() == null && lh.getShowroom().getMaShowroom().equals(nv.getShowroom().getMaShowroom());
        if (!cuaMinh && !chuaAiNhan) {
            throw new ForbiddenException("Lịch hẹn không thuộc phạm vi của bạn");
        }
        return lh;
    }

    // Lịch còn hiệu lực: chưa hủy, chưa bị từ chối, chưa hoàn thành
    private boolean dangHieuLuc(LichHen lh) {
        return lh.getTrangThaiLichHen() == TrangThaiLichHen.CHO_XAC_NHAN
                || lh.getTrangThaiLichHen() == TrangThaiLichHen.DA_XAC_NHAN;
    }

    private String maYeuCau(LichHen lh) {
        return String.format("LH-%04d", lh.getMaLichHen());
    }

    private String tieuDe(LichHen lh) {
        return lh.getLoaiLichHen().name() + " - " + lh.getXe().getTenPhienBan();
    }

    private AppointmentDetailDTO chuyenThanhChiTiet(LichHen lh) {
        TaiKhoan dealer = lh.getNhanVien() != null ? lh.getNhanVien().getTaiKhoan() : null;
        return new AppointmentDetailDTO(
                lh.getMaLichHen(),
                maYeuCau(lh),
                lh.getTrangThaiLichHen().name(),
                lh.getNgayTao(),
                lh.getHoTenLienHe(),
                lh.getSdtLienHe(),
                lh.getEmailLienHe(),
                tieuDe(lh),
                lh.getThoiGianHen(),
                lh.getThoiGianHen().format(TIME_FORMATTER) + " - " + lh.getThoiGianHen().plusHours(1).format(TIME_FORMATTER),
                lh.getShowroom().getTenShowroom(),
                lh.getCauHinh() != null ? lh.getCauHinh().getTenCauHinh() : lh.getXe().getTenPhienBan(),
                lh.getGhiChu(),
                lh.getLyDoTuChoi(),
                dealer != null ? dealer.getHoTen() : null,
                // mã nhân viên (frontend hiển thị dạng DL-007), không phải mã tài khoản
                lh.getNhanVien() != null ? lh.getNhanVien().getMaNV() : null,
                lh.getLoaiLichHen() != null ? lh.getLoaiLichHen().name() : null,
                lh.getMoTaNgan(),
                lh.getXe() != null ? lh.getXe().getTenPhienBan() : null,
                lh.getLyDoTuChoi(),
                CauHinhLichHen.from(lh.getCauHinh())
        );
    }

}
