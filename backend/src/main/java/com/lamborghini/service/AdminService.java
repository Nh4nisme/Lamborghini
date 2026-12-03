package com.lamborghini.service;

import com.lamborghini.dto.admin.showroom.request.CapNhatShowroomRequest;
import com.lamborghini.dto.admin.showroom.response.ShowroomResponse;
import com.lamborghini.dto.admin.showroom.response.ShowroomDetailResponse;
import com.lamborghini.dto.admin.taiKhoan.request.CapNhatCustomerRequest;
import com.lamborghini.dto.admin.taiKhoan.response.CustomerResponseAll;

import com.lamborghini.dto.admin.danhMucXe.response.DanhMucXeResponse;
import com.lamborghini.dto.admin.danhMucXe.response.PhuTungResponse;
import com.lamborghini.dto.admin.danhMucXe.response.XeChiTietResponse;
import com.lamborghini.dto.admin.lichhen.request.DieuChuyenRequest;
import com.lamborghini.dto.customer.lichhen.response.CauHinhLichHen;
import com.lamborghini.dto.admin.lichhen.request.PhanCongRequest;
import com.lamborghini.dto.admin.lichhen.response.AdminAppointmentDetailResponse;
import com.lamborghini.dto.admin.lichhen.response.AdminAppointmentListResponse;
import com.lamborghini.dto.admin.lichhen.response.DealerPhuTrachResponse;
import com.lamborghini.dto.admin.lichhen.response.LichSuDieuChuyenResponse;
import com.lamborghini.dto.admin.taiKhoan.response.DealerResponseAll;
import com.lamborghini.dto.admin.taiKhoan.response.DealerListResponse;
import com.lamborghini.entity.*;
import com.lamborghini.dto.admin.tuychon.request.TuyChonRequest;
import com.lamborghini.dto.admin.tuychon.response.TuyChonAdminResponse;
import com.lamborghini.dto.admin.tuychon.response.XoaTuyChonResponse;
import com.lamborghini.enums.TrangThaiTuyChonCauHinh;
import com.lamborghini.enums.TrangThaiLichHen;
import com.lamborghini.enums.TrangThaiYeuCauDieuChuyen;
import com.lamborghini.enums.TrangThaiShowroom;
import com.lamborghini.dto.admin.taiKhoan.response.CustomersResponseShowroom;
import com.lamborghini.exception.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.lamborghini.entity.CauHinh;
import com.lamborghini.entity.KhachHang;
import com.lamborghini.entity.TaiKhoan;
import com.lamborghini.entity.Xe;
import com.lamborghini.enums.VaiTro;
import com.lamborghini.repository.*;
import lombok.RequiredArgsConstructor;
import com.lamborghini.service.AIAssistant.VectorIndexEvent;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Time;
import java.time.LocalDate;
import java.math.BigInteger;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminService {

    private final XeRepository xeRepository;
    private final TaiKhoanRepository taiKhoanRepository;
    private final KhachHangRepository khachHangRepository;
    private final LichHenRepository lichHenRepository;
    private final CauHinhRepository cauHinhRepository;
    private final PhuTungCoBanRepository phuTungCoBanRepository;
    private final ChiTietCauHinhRepository chiTietCauHinhRepository;
    private final ShowroomRepository showroomRepository;
    private final XeTuyChonCauHinhRepository xeTuyChonCauHinhRepository;
    private final NhanVienRepository nhanVienRepository;
    private final QuanTriVienRepository quanTriVienRepository;
    private final YeuCauDieuChuyenRepository yeuCauDieuChuyenRepository;
    private final QuanTriVienYeuCauDieuChuyenRepository quanTriVienYeuCauDieuChuyenRepository;
    private final ThongBaoRepository thongBaoRepository;
    private final ThongBaoService thongBaoService;
    private final TuyChonCauHinhRepository tuyChonCauHinhRepository; // UC029: tùy chọn cấu hình
    private final ApplicationEventPublisher eventPublisher;


    // =============== Chức năng Danh mục xe ===============
    
    // admin trả về tất cả model xe trong hệ thống để quản lý
    public List<DanhMucXeResponse> getAllXeTrongHeThong() {
        List<Xe> danhSachXe = xeRepository.findAll();

        return danhSachXe.stream()
                .map(x -> new DanhMucXeResponse(
                        x.getTenPhienBan(),
                        String.format("MD-%03d", x.getMaXe()),
                        x.getDongCo(),
                        x.getTocDoToiDa(),
                        x.getTrangThai().toString()
                )).toList();
    }

    // admin lấy tất cả model có trạng thái HIEN_THI trong hệ thống
    public List<DanhMucXeResponse> getAllXeDangHienThi() {
        List<Xe> danhSachXe = xeRepository.getAllXeDangHienThi();

        return danhSachXe.stream()
                .map(x -> new DanhMucXeResponse(
                        x.getTenPhienBan(),
                        String.format("MD-%03d", x.getMaXe()),
                        x.getDongCo(),
                        x.getTocDoToiDa(),
                        x.getTrangThai().toString()
                )).toList();
    }

    // admin lấy tất cả model có trạng thái BAN_NHAP trong hệ thống
    public List<DanhMucXeResponse> getAllXeDangLaBanNhap() {
        List<Xe> danhSachXe = xeRepository.getAllXeDangLaBanNhap();

        return danhSachXe.stream()
                .map(x -> new DanhMucXeResponse(
                        x.getTenPhienBan(),
                        String.format("MD-%03d", x.getMaXe()),
                        x.getDongCo(),
                        x.getTocDoToiDa(),
                        x.getTrangThai().toString()
                )).toList();
    }

    // admin tìm kiếm xe trong phần danh mục xe của admin
    public List<DanhMucXeResponse> searchXeCuaDanhMucXeAdmin(String keyword) {
        List<Xe> danhSachXe = xeRepository.searchXeCuaDanhMucXeAdmin(keyword);

        return danhSachXe.stream()
                .map(x -> new DanhMucXeResponse(
                        x.getTenPhienBan(),
                        String.format("MD-%03d", x.getMaXe()),
                        x.getDongCo(),
                        x.getTocDoToiDa(),
                        x.getTrangThai().toString()
                )).toList();
    }

    // UC026: admin xem chi tiết một xe (thông số, hình ảnh, phụ tùng cơ bản)
    @Transactional
    public XeChiTietResponse getChiTietXe(Integer maXe) {
        Xe xe = xeRepository.findById(maXe)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy xe có id là: " + maXe));

        List<PhuTungResponse> danhSachPhuTung = phuTungCoBanRepository.findByXe_MaXe(maXe).stream()
                .map(p -> new PhuTungResponse(p.getMaPhuTung(), p.getTenPhuTung(), p.getMoTa()))
                .toList();

        return new XeChiTietResponse(
                xe.getMaXe(),
                String.format("MD-%03d", xe.getMaXe()),
                xe.getTenPhienBan(),
                xe.getGiaKhoiDiem(),
                xe.getDongCo(),
                xe.getCongSuat(),
                xe.getTocDoToiDa(),
                xe.getGiaToc(),
                xe.getTocDoDongCo(),
                xe.getPhanKhoi(),
                xe.getHinhAnh(),
                xe.getMoTa(),
                xe.getTrangThai(),
                xe.getDongXe() != null ? xe.getDongXe().getMaDongXe() : null,
                xe.getDongXe() != null ? xe.getDongXe().getTenDongXe() : null,
                danhSachPhuTung
        );
    }

    // UC028: admin xóa xe, chỉ khi xe chưa có trong lịch hẹn/bản cấu hình nào
    @Transactional
    public void xoaXe(Integer maXe) {
        Xe xe = xeRepository.findById(maXe)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy xe có id là: " + maXe));

        long soLichHen = lichHenRepository.countByXe_MaXe(maXe);
        long soCauHinh = chiTietCauHinhRepository.countByXe_MaXe(maXe);

        if (soLichHen > 0 || soCauHinh > 0) {
            log.warn("Không thể xóa xe {} - có {} lịch hẹn, {} bản cấu hình", maXe, soLichHen, soCauHinh);
            throw new ConflictException(
                    "Không thể xóa xe \"" + xe.getTenPhienBan() + "\" vì đang có "
                            + soLichHen + " yêu cầu/lịch hẹn và " + soCauHinh + " bản cấu hình sử dụng xe này");
        }

        // phu_tung_co_ban tự xóa theo (ON DELETE CASCADE), xe_tuy_chon_cau_hinh thì phải xóa tay
        xeTuyChonCauHinhRepository.deleteByXe_MaXe(maXe);
        xeRepository.delete(xe);
        eventPublisher.publishEvent(VectorIndexEvent.delete(VectorIndexEvent.EntityType.XE, maXe));
        log.info("Đã xóa xe với ID: {}", maXe);
    }

    // =============== Chức năng Tài khoản Customer ===============

    //-------------------- chức năng tài khoản của admin---------------------------
    // UC030: Admin xem danh sách tài khoản Customer có phân trang
    public Page<CustomerResponseAll> getAllCustomers(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<KhachHang> khachHangPage = khachHangRepository.findAllCustomersWithPagination(pageable);
        
        return khachHangPage.map(kh -> {
            TaiKhoan tk = kh.getTaiKhoan();
            return new CustomerResponseAll(
                    kh.getMaKhachHang(),
                    tk.getMaTaiKhoan(),
                    tk.getHoTen(),
                    tk.getEmail(),
                    tk.getSdt(),
                    kh.getMaQuocGia(),
                    tk.getTrangThai(),
                    tk.getNgayTao()
            );
        });
    }
    
    // UC030: Lấy customer theo ID
    public CustomerResponseAll getCustomerById(Integer maKH) {
        KhachHang kh = khachHangRepository.findById(maKH)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy khách hàng với mã: " + maKH));
        
        TaiKhoan tk = kh.getTaiKhoan();
        return new CustomerResponseAll(
                kh.getMaKhachHang(),
                tk.getMaTaiKhoan(),
                tk.getHoTen(),
                tk.getEmail(),
                tk.getSdt(),
                kh.getMaQuocGia(),
                tk.getTrangThai(),
                tk.getNgayTao()
        );
    }
    
    // UC030: Cập nhật thông tin customer
    @Transactional
    public CustomerResponseAll capNhatCustomer(Integer maKH, CapNhatCustomerRequest request) {
        KhachHang kh = khachHangRepository.findById(maKH)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy khách hàng với mã: " + maKH));
        
        TaiKhoan tk = kh.getTaiKhoan();
        
        // Validate vai trò phải là CUSTOMER
        if (tk.getVaiTro() != VaiTro.CUSTOMER) {
            throw new BadRequestException("Chỉ được phép cập nhật tài khoản khách hàng");
        }
        
        // Cập nhật thông tin
        tk.setHoTen(request.hoTen());
        tk.setEmail(request.email());
        tk.setSdt(request.sdt());
        kh.setMaQuocGia(request.maQuocGia());
        
        taiKhoanRepository.save(tk);
        khachHangRepository.save(kh);
        
        return new CustomerResponseAll(
                kh.getMaKhachHang(),
                tk.getMaTaiKhoan(),
                tk.getHoTen(),
                tk.getEmail(),
                tk.getSdt(),
                kh.getMaQuocGia(),
                tk.getTrangThai(),
                tk.getNgayTao()
        );
    }
    // lấy các tài khoản có lịch hẹn với showroom được admin login quản lý
    public List<CustomersResponseShowroom> getAllTaiKhoanCoLichHenTaiCacShowroomDuocQuanLy(Integer maTKAdminQL) {

        return taiKhoanRepository.getAllTaiKhoanCoLichHenTaiCacShowroomDuocQuanLy(maTKAdminQL);

    }

    // lấy tất cả tài khoản dealer trong hệ thống
    public List<DealerListResponse> getAllDealerTrongHeThong() {
        return taiKhoanRepository.getAllTaiKhoanDealer();
    }

    // lấy tất cả tài khoản dealer thuộc các showroom mà admin đang login quản lý
    public List<DealerListResponse> getAllDealerThuocCacShowroomDuocQuanLy(Integer maTK) {
        return taiKhoanRepository.getAllDealerThuocCacShowroomDuocQuanLy(maTK);
    }

    // admin Xóa tài khoản customer
    @Transactional
    public void xoaTaiKhoanKhachHang(Integer maKH) {
        // Tìm KhachHang theo maKH
        KhachHang kh = khachHangRepository.findById(maKH)
                .orElseThrow(() -> new NotFoundException("maKH", "Không tìm thấy khách hàng với mã: " + maKH));
        
        // Lấy TaiKhoan từ KhachHang
        TaiKhoan tk = kh.getTaiKhoan();
        if (tk == null) {
            throw new NotFoundException("maKH", "Không tìm thấy tài khoản cho khách hàng");
        }
        
        Integer maTK = tk.getMaTaiKhoan();

        // Validate vai trò phải là CUSTOMER
        if (tk.getVaiTro() != VaiTro.CUSTOMER) {
            throw new BadRequestException("maKH", "Chỉ được phép xóa tài khoản của khách hàng, không được phép xóa dealer và admin");
        }

        // Kiểm tra có lịch hẹn không
        boolean hasLichHens = lichHenRepository.existsByKhachHang_MaKhachHang(maKH);
        if (hasLichHens) {
            long soLichHen = lichHenRepository.countByKhachHang_MaKhachHang(maKH);
            log.warn("Không thể xóa customer {} - có {} lịch hẹn", maKH, soLichHen);
            throw new ConflictException("maKH", String.format("Không thể xóa tài khoản này vì customer đã có %d yêu cầu báo giá/đặt chỗ trong hệ thống", soLichHen));
        }

        // Kiểm tra số lượng cấu hình
        long soCauHinh = cauHinhRepository.countByTaiKhoan_MaTaiKhoan(maTK);
        if (soCauHinh > 0) {
            log.info("Customer {} có {} cấu hình đã lưu - sẽ xóa cùng", maKH, soCauHinh);
        }

        // Xóa theo cascade
        try {
            // Xóa các cấu hình đã lưu (cascade sẽ xóa ChiTietCauHinh)
            if (soCauHinh > 0) {
                List<CauHinh> danhSachCauHinh = cauHinhRepository.getAllByTaiKhoan_MaTaiKhoan(maTK);
                cauHinhRepository.deleteAll(danhSachCauHinh);
                log.info("Đã xóa {} cấu hình của customer {}", soCauHinh, maKH);
            }

            // Xóa thông báo gắn với tài khoản (nếu có) trước khi xóa tài khoản
            if (thongBaoRepository != null) {
                thongBaoRepository.deleteByTaiKhoan_MaTaiKhoan(maTK);
            }

            // Xóa KhachHang
            khachHangRepository.delete(kh);
            log.info("Đã xóa KhachHang với ID: {}", maKH);

            // Xóa TaiKhoan
            taiKhoanRepository.delete(tk);
            log.info("Đã xóa TaiKhoan với ID: {}", maTK);

            log.info("Xóa customer {} thành công", maKH);

        } catch (Exception e) {
            log.error("Lỗi khi xóa customer {}: {}", maKH, e.getMessage(), e);
            throw new RuntimeException("Lỗi khi xóa tài khoản: " + e.getMessage(), e);
        }
    }
    // -------------------- chức năng showroom của admin --------------------------
    // lấy tất cả showroom có trong hệ thống
    public List<ShowroomResponse> getAllShowroom() {
        return showroomRepository.getAllShowroom();
    }

    // UC: Lấy chi tiết showroom theo ID
    @Transactional(readOnly = true)
    public ShowroomDetailResponse getShowroomDetail(Integer maShowroom, Integer maTaiKhoan) {
        Showroom showroom = showroomRepository.findById(maShowroom)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy showroom có id là: " + maShowroom));

        TaiKhoan taiKhoan = taiKhoanRepository.findByMaTaiKhoan(maTaiKhoan);
        
        // Nếu là ADMIN_QUAN_LY_SHOWROOM thì kiểm tra quyền
        if (!taiKhoan.getVaiTro().equals(VaiTro.SUPER_ADMIN)) {
            Integer coQuyen = showroomRepository.kiemTraQuyenTruyCapShowroomCuaAdmin(maShowroom, maTaiKhoan);
            if (coQuyen != 1) {
                throw new ForbiddenException("Bạn không có quyền truy cập vào showroom này");
            }
        }

        // Đếm số dealer thuộc showroom
        Integer soDealers = nhanVienRepository.countByShowroom_MaShowroom(maShowroom);

        // Đếm số yêu cầu liên quan đến showroom
        Integer soYeuCau = lichHenRepository.countByShowroom_MaShowroom(maShowroom);

        // Format giờ từ Time sang String (HH:mm)
        String gioMoCua = showroom.getGioMoCua() != null 
            ? showroom.getGioMoCua().toString().substring(0, 5) 
            : null;
        String gioDongCua = showroom.getGioDongCua() != null 
            ? showroom.getGioDongCua().toString().substring(0, 5) 
            : null;

        return new ShowroomDetailResponse(
                String.format("SR-%03d", showroom.getMaShowroom()),
                showroom.getTenShowroom(),
                showroom.getDiaChi(),
                showroom.getKhuVuc(),
                showroom.getSoDienThoai(),
                gioMoCua,
                gioDongCua,
                showroom.getTrangThai().name(),
                soDealers,
                soYeuCau
        );
    }

    // UC: Cập nhật thông tin showroom
    @Transactional
    public ShowroomDetailResponse capNhatShowroom(Integer maShowroom, CapNhatShowroomRequest request, Integer maTaiKhoan) {
        Showroom showroom = showroomRepository.findById(maShowroom)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy showroom có id là: " + maShowroom));

        TaiKhoan taiKhoan = taiKhoanRepository.findByMaTaiKhoan(maTaiKhoan);
        
        // Nếu là ADMIN_QUAN_LY_SHOWROOM thì kiểm tra quyền
        if (!taiKhoan.getVaiTro().equals(VaiTro.SUPER_ADMIN)) {
            Integer coQuyen = showroomRepository.kiemTraQuyenTruyCapShowroomCuaAdmin(maShowroom, maTaiKhoan);
            if (coQuyen != 1) {
                throw new ForbiddenException("Bạn không có quyền cập nhật showroom này");
            }
        }

        // Cập nhật thông tin
        if (request.tenShowroom() != null && !request.tenShowroom().trim().isEmpty()) {
            showroom.setTenShowroom(request.tenShowroom().trim());
        }

        if (request.diaChi() != null && !request.diaChi().trim().isEmpty()) {
            showroom.setDiaChi(request.diaChi().trim());
        }

        if (request.khuVuc() != null) {
            showroom.setKhuVuc(request.khuVuc().trim());
        }

        if (request.soDienThoai() != null) {
            showroom.setSoDienThoai(request.soDienThoai().trim());
        }

        // Cập nhật giờ mở/đóng cửa
        if (request.gioMoCua() != null && !request.gioMoCua().trim().isEmpty()) {
            try {
                showroom.setGioMoCua(Time.valueOf(request.gioMoCua() + ":00"));
            } catch (IllegalArgumentException e) {
                    throw new BadRequestException("gioMoCua", "Định dạng giờ mở cửa không hợp lệ (HH:mm)");
            }
        }

        if (request.gioDongCua() != null && !request.gioDongCua().trim().isEmpty()) {
            try {
                showroom.setGioDongCua(Time.valueOf(request.gioDongCua() + ":00"));
            } catch (IllegalArgumentException e) {
                throw new BadRequestException("gioDongCua", "Định dạng giờ đóng cửa không hợp lệ (HH:mm)");
            }
        }

        if (showroom.getGioMoCua() != null && showroom.getGioDongCua() != null
                && !showroom.getGioMoCua().before(showroom.getGioDongCua())) {
            throw new BadRequestException("gioDongCua", "Giờ đóng cửa phải sau giờ mở cửa");
        }

        // Cập nhật trạng thái
        if (request.trangThai() != null) {
            try {
                TrangThaiShowroom trangThai = TrangThaiShowroom.valueOf(request.trangThai());
                showroom.setTrangThai(trangThai);
            } catch (IllegalArgumentException e) {
                throw new BadRequestException("trangThai", "Trạng thái không hợp lệ");
            }
        }

        showroom = showroomRepository.save(showroom);
        eventPublisher.publishEvent(VectorIndexEvent.upsert(VectorIndexEvent.EntityType.SHOWROOM, showroom.getMaShowroom()));

        // Trả về chi tiết showroom sau khi cập nhật
        return getShowroomDetail(showroom.getMaShowroom(), maTaiKhoan);
    }
    // lấy tất cả dealer trực thuộc tại một showroom
    public List<DealerResponseAll> getAllDealerTheoMaShowroom(Integer maShowroom, Integer maTK){

        Integer coQuyen = showroomRepository.kiemTraQuyenTruyCapShowroomCuaAdmin(maShowroom, maTK);




        TaiKhoan taiKhoan = taiKhoanRepository.findByMaTaiKhoan(maTK);

        if(taiKhoan.getVaiTro().equals(VaiTro.SUPER_ADMIN)) {
            return showroomRepository.getAllDealerTheoMaShowroom(maShowroom);
        }

        if(coQuyen != 1) {
            throw new ForbiddenException("Bạn không có quyền truy cập vào showroom này");
        }


        return showroomRepository.getAllDealerTheoMaShowroom(maShowroom);


    }
    // lấy tất cả showroom mà admin đang login quản lý
    public List<ShowroomResponse> getShowroomDuocQuanLyBoiAdminDangLogin(Integer maTK) {
        return showroomRepository.getShowroomDuocQuanLyBoiAdminDangLogin(maTK);
    }

    // =============== Chức năng Yêu cầu & Lịch hẹn ===============

    // UC035: Admin xem danh sách toàn bộ yêu cầu/lịch hẹn có phân trang
    @Transactional(readOnly = true)
    public Page<AdminAppointmentListResponse> getAllAppointments(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<LichHen> lichHenPage = lichHenRepository.findAllAppointmentsForAdmin(pageable);
        
        return lichHenPage.map(lh -> {
            NhanVien nv = lh.getNhanVien();
            String tenDealer = nv != null ? nv.getTaiKhoan().getHoTen() : "Chưa phân công";
            
            return new AdminAppointmentListResponse(
                    lh.getMaLichHen(),
                    String.format("LH-%04d", lh.getMaLichHen()),
                    lh.getLoaiLichHen() != null ? lh.getLoaiLichHen().name() : null,
                    lh.getTrangThaiLichHen() != null ? lh.getTrangThaiLichHen().name() : null,
                    lh.getNgayTao(),
                    lh.getThoiGianHen(),
                    lh.getHoTenLienHe(),
                    lh.getEmailLienHe(),
                    lh.getXe().getTenPhienBan(),
                    lh.getShowroom().getTenShowroom(),
                    tenDealer,
                    lh.getMoTaNgan()
            );
        });
    }

    // UC035: ADMIN_QUAN_LY_SHOWROOM xem danh sách lịch hẹn thuộc showroom mình quản lý
    @Transactional(readOnly = true)
    public Page<AdminAppointmentListResponse> getAllAppointmentsForShowroomAdmin(int page, int size, Integer maTaiKhoan) {
        Pageable pageable = PageRequest.of(page, size);
        Page<LichHen> lichHenPage = lichHenRepository.findAllAppointmentsForShowroomAdmin(maTaiKhoan, pageable);
        
        return lichHenPage.map(lh -> {
            NhanVien nv = lh.getNhanVien();
            String tenDealer = nv != null ? nv.getTaiKhoan().getHoTen() : "Chưa phân công";
            
            return new AdminAppointmentListResponse(
                    lh.getMaLichHen(),
                    String.format("LH-%04d", lh.getMaLichHen()),
                    lh.getLoaiLichHen() != null ? lh.getLoaiLichHen().name() : null,
                    lh.getTrangThaiLichHen() != null ? lh.getTrangThaiLichHen().name() : null,
                    lh.getNgayTao(),
                    lh.getThoiGianHen(),
                    lh.getHoTenLienHe(),
                    lh.getEmailLienHe(),
                    lh.getXe().getTenPhienBan(),
                    lh.getShowroom().getTenShowroom(),
                    tenDealer,
                    lh.getMoTaNgan()
            );
        });
    }

    // UC036: admin xem chi tiết yêu cầu (Dealer đang xử lý + lịch sử điều chuyển)
    @Transactional(readOnly = true)
    public AdminAppointmentDetailResponse getChiTietYeuCau(Integer maLichHen, Integer maTaiKhoan) {
        LichHen lh = timLichHen(maLichHen);
        
        TaiKhoan taiKhoan = taiKhoanRepository.findByMaTaiKhoan(maTaiKhoan);
        
        // Nếu là SUPER_ADMIN thì xem được tất cả
        if (taiKhoan.getVaiTro().equals(VaiTro.SUPER_ADMIN)) {
            return chuyenThanhChiTiet(lh);
        }
        
        // Nếu là ADMIN_QUAN_LY_SHOWROOM thì kiểm tra quyền
        Integer coQuyen = showroomRepository.kiemTraQuyenTruyCapShowroomCuaAdmin(lh.getShowroom().getMaShowroom(), maTaiKhoan);
        if (coQuyen != 1) {
            throw new ForbiddenException("Bạn không có quyền truy cập vào lịch hẹn này");
        }
        
        return chuyenThanhChiTiet(lh);
    }

    // UC030: Lấy customer theo ID (SUPER_ADMIN)
    public CustomerResponseAll getCustomerById(Integer maKH, Integer maTaiKhoan) {
        KhachHang kh = khachHangRepository.findById(maKH)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy khách hàng với mã: " + maKH));
        
        TaiKhoan taiKhoan = taiKhoanRepository.findByMaTaiKhoan(maTaiKhoan);
        
        // Nếu là SUPER_ADMIN thì xem được tất cả
        if (taiKhoan.getVaiTro().equals(VaiTro.SUPER_ADMIN)) {
            TaiKhoan tk = kh.getTaiKhoan();
            return new CustomerResponseAll(
                    kh.getMaKhachHang(),
                    tk.getMaTaiKhoan(),
                    tk.getHoTen(),
                    tk.getEmail(),
                    tk.getSdt(),
                    kh.getMaQuocGia(),
                    tk.getTrangThai(),
                    tk.getNgayTao()
            );
        }
        
        // Nếu là ADMIN_QUAN_LY_SHOWROOM thì kiểm tra quyền
        List<Integer> showroomIds = showroomRepository.getShowroomDuocQuanLyBoiAdminDangLogin(maTaiKhoan)
                .stream()
                .map(sr -> Integer.parseInt(sr.maShowroom().replace("SR-", "")))
                .toList();
        
        boolean hasAccessToCustomer = lichHenRepository.findByEmailLienHe(kh.getTaiKhoan().getEmail())
                .stream()
                .anyMatch(lh -> showroomIds.contains(lh.getShowroom().getMaShowroom()));
        
        if (!hasAccessToCustomer) {
            throw new ForbiddenException("Bạn không có quyền truy cập vào thông tin khách hàng này");
        }
        
        TaiKhoan tk = kh.getTaiKhoan();
        return new CustomerResponseAll(
                kh.getMaKhachHang(),
                tk.getMaTaiKhoan(),
                tk.getHoTen(),
                tk.getEmail(),
                tk.getSdt(),
                kh.getMaQuocGia(),
                tk.getTrangThai(),
                tk.getNgayTao()
        );
    }
    
    // UC030: Lấy dealer theo ID
    public DealerResponseAll getDealerById(Integer maNV, Integer maTaiKhoan) {
        NhanVien nv = nhanVienRepository.findById(maNV)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy dealer với mã: " + maNV));
        
        TaiKhoan taiKhoan = taiKhoanRepository.findByMaTaiKhoan(maTaiKhoan);
        
        // Nếu là SUPER_ADMIN thì xem được tất cả
        if (taiKhoan.getVaiTro().equals(VaiTro.SUPER_ADMIN)) {
            TaiKhoan tk = nv.getTaiKhoan();
            return new DealerResponseAll(
                    nv.getMaNV(),
                    tk.getMaTaiKhoan(),
                    tk.getHoTen(),
                    tk.getEmail(),
                    tk.getSdt(),
                    nv.getShowroom().getMaShowroom(),
                    nv.getShowroom().getTenShowroom(),
                    tk.getTrangThai().name(),
                    tk.getNgayTao()
            );
        }
        
        // Nếu là ADMIN_QUAN_LY_SHOWROOM thì kiểm tra quyền
        Integer coQuyen = showroomRepository.kiemTraQuyenTruyCapShowroomCuaAdmin(nv.getShowroom().getMaShowroom(), maTaiKhoan);
        if (coQuyen != 1) {
            throw new ForbiddenException("Bạn không có quyền truy cập vào thông tin dealer này");
        }
        
        TaiKhoan tk = nv.getTaiKhoan();
        return new DealerResponseAll(
                nv.getMaNV(),
                tk.getMaTaiKhoan(),
                tk.getHoTen(),
                tk.getEmail(),
                tk.getSdt(),
                nv.getShowroom().getMaShowroom(),
                nv.getShowroom().getTenShowroom(),
                tk.getTrangThai().name(),
                tk.getNgayTao()
        );
    }

    // UC037: admin chủ động điều chuyển yêu cầu sang Dealer khác
    @Transactional
    public AdminAppointmentDetailResponse dieuChuyen(Integer maLichHen, DieuChuyenRequest req, Integer maTK) {
        if (req == null || req.maNvMoi() == null) {
            throw new BadRequestException("Vui lòng chọn Dealer nhận yêu cầu");
        }
        String lyDo = req.lyDo() == null ? "" : req.lyDo().trim();
        if (lyDo.isEmpty()) {
            throw new BadRequestException("Lý do điều chuyển không được để trống");
        }
        if (lyDo.length() > 500) {
            throw new BadRequestException("Lý do điều chuyển tối đa 500 ký tự");
        }

        LichHen lh = timLichHen(maLichHen);

        TaiKhoan taiKhoanAdmin = taiKhoanRepository.findByMaTaiKhoan(maTK);
        if (taiKhoanAdmin != null && taiKhoanAdmin.getVaiTro() == VaiTro.ADMIN_QUAN_LY_SHOWROOM) {
            Integer coQuyen = showroomRepository.kiemTraQuyenTruyCapShowroomCuaAdmin(
                    lh.getShowroom().getMaShowroom(), maTK);
            if (coQuyen == null || coQuyen != 1) {
                throw new ForbiddenException("Bạn không có quyền điều chuyển lịch hẹn của showroom này");
            }
        }

        // Chỉ điều chuyển yêu cầu chưa hoàn tất
        if (lh.getTrangThaiLichHen() != TrangThaiLichHen.CHO_XAC_NHAN
                && lh.getTrangThaiLichHen() != TrangThaiLichHen.DA_XAC_NHAN) {
            throw new BadRequestException(
                    "Chỉ có thể điều chuyển yêu cầu đang chờ xác nhận hoặc đã xác nhận");
        }

        NhanVien dealerMoi = nhanVienRepository.findById(req.maNvMoi())
                .orElseThrow(() -> new NotFoundException("Không tìm thấy Dealer có id là: " + req.maNvMoi()));
        NhanVien dealerCu = lh.getNhanVien();

        if (dealerCu != null && dealerCu.getMaNV().equals(dealerMoi.getMaNV())) {
            throw new BadRequestException("Yêu cầu đang do Dealer này xử lý");
        }

        // DB có khóa ngoại kép (ma_nv, ma_showroom): Dealer mới phải cùng showroom với yêu cầu
        if (!dealerMoi.getShowroom().getMaShowroom().equals(lh.getShowroom().getMaShowroom())) {
            throw new BadRequestException(
                    "Dealer mới phải thuộc cùng showroom với yêu cầu");
        }

        // Quyền đã kiểm tra theo vai trò ở SecurityConfig; bảng quan_tri_vien chỉ dùng để ghi tên admin vào nhật ký (nếu có)
        QuanTriVien admin = quanTriVienRepository.findByTaiKhoan_MaTaiKhoan(maTK).orElse(null);

        // Ghi lịch sử: dùng yêu cầu đang chờ xử lý của Dealer nếu có, nếu không thì admin tự tạo bản ghi
        YeuCauDieuChuyen yeuCau = yeuCauDieuChuyenRepository
                .findFirstByLichHen_MaLichHenAndTrangThai(maLichHen, TrangThaiYeuCauDieuChuyen.CHO_XU_LY)
                .orElse(null);

        if (yeuCau != null) {
            if (yeuCau.getNhanVienTuChoi().getMaNV().equals(dealerMoi.getMaNV())) {
                throw new BadRequestException(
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
        }

        // Nhật ký admin cần ma_qt (khóa chính kép), tài khoản chưa có trong quan_tri_vien thì bỏ qua
        if (yeuCau != null && admin != null) {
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

        // Dealer cũ không còn phụ trách, Dealer mới nhận lịch
        lh.setNhanVien(dealerMoi);
        lichHenRepository.save(lh);

        thongBaoService.thongBaoDieuChuyenDealerMoi(lh, dealerMoi);

        return chuyenThanhChiTiet(lh);
    }

    // Danh sách Dealer đang hoạt động cùng showroom với yêu cầu, để admin chọn khi phân công / điều chuyển
    @Transactional(readOnly = true)
    public List<DealerPhuTrachResponse> getDealerCuaLichHen(Integer maLichHen) {
        LichHen lh = timLichHen(maLichHen);
        return nhanVienRepository.findDealerHoatDongTheoShowroom(lh.getShowroom().getMaShowroom()).stream()
                .map(nv -> new DealerPhuTrachResponse(
                        nv.getMaNV(),
                        nv.getTaiKhoan().getMaTaiKhoan(),
                        nv.getTaiKhoan().getHoTen(),
                        nv.getTaiKhoan().getEmail(),
                        nv.getTaiKhoan().getSdt()))
                .toList();
    }

    // Admin phân công Dealer cho yêu cầu chưa có người phụ trách (đã có Dealer thì dùng điều chuyển).
    // Admin chỉ định thì coi như Dealer đã xác nhận: chuyển luôn sang DA_XAC_NHAN (giống Dealer tự bấm xác nhận)
    @Transactional
    public AdminAppointmentDetailResponse phanCong(Integer maLichHen, PhanCongRequest req) {
        if (req == null || req.maNv() == null) {
            throw new BadRequestException("Vui lòng chọn Dealer phụ trách");
        }

        LichHen lh = timLichHen(maLichHen);
        if (lh.getTrangThaiLichHen() != TrangThaiLichHen.CHO_XAC_NHAN) {
            throw new BadRequestException("Chỉ phân công được yêu cầu đang chờ xác nhận");
        }
        if (lh.getNhanVien() != null) {
            throw new BadRequestException(
                    "Yêu cầu đã có Dealer phụ trách, hãy dùng chức năng điều chuyển");
        }

        NhanVien dealer = nhanVienRepository.findById(req.maNv())
                .orElseThrow(() -> new NotFoundException("Không tìm thấy Dealer"));
        if (!dealer.getShowroom().getMaShowroom().equals(lh.getShowroom().getMaShowroom())) {
            throw new BadRequestException("Dealer phải thuộc cùng showroom với yêu cầu");
        }

        lh.setNhanVien(dealer);
        lh.setTrangThaiLichHen(TrangThaiLichHen.DA_XAC_NHAN);
        lichHenRepository.save(lh);
        thongBaoService.thongBaoPhanCongDealer(lh, dealer);

        return chuyenThanhChiTiet(lh);
    }

    // =============== Helper methods (private) ===============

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
                lichSu,
                lh.getMoTaNgan(),
                CauHinhLichHen.from(lh.getCauHinh())
        );
    }

    // =====================================================================
    // =============== UC029: Tùy chọn cấu hình (TuyChon) ==================
    // Quản lý màu sơn, mâm, nội thất, phanh, gói, lốp (bảng tuy_chon_cau_hinh)
    // =====================================================================

    // Tên nhóm theo dữ liệu hiện có; nhóm mới phải thêm ở đây và ở frontend
    private static final Map<Integer, String> NHOM_TUY_CHON = Map.of(
            1, "Màu sơn ngoại thất", 2, "Mâm xe", 3, "Nội thất", 4, "Phanh", 5, "Gói tùy chọn", 6, "Lốp xe");

    @Transactional(readOnly = true)
    public List<TuyChonAdminResponse> getDanhSachTuyChon(Integer nhom) {
        Map<Integer, List<Integer>> xeTheoTuyChon = new HashMap<>();
        for (Object[] cap : xeTuyChonCauHinhRepository.findAllCapTuyChonXe()) {
            xeTheoTuyChon.computeIfAbsent((Integer) cap[0], k -> new ArrayList<>()).add((Integer) cap[1]);
        }
        // đếm cấu hình đang dùng từng tùy chọn bằng 1 truy vấn cho cả danh sách (trước đây 1 truy vấn/tùy chọn, mất ~12 giây với 43 tùy chọn)
        Map<Integer, Long> soCauHinhTheoTuyChon = demCauHinhTheoTuyChon();
        return tuyChonCauHinhRepository.findAllForAdmin(nhom).stream()
                .map(t -> toTuyChonResponse(t, xeTheoTuyChon.getOrDefault(t.getMaTuyChon(), List.of()),
                        soCauHinhTheoTuyChon.getOrDefault(t.getMaTuyChon(), 0L)))
                .toList();
    }

    @Transactional
    public TuyChonAdminResponse themTuyChon(TuyChonRequest req) {
        TuyChonCauHinh t = chuanHoaTuyChon(req);
        if (tuyChonCauHinhRepository.existsByNhomTuyChonAndTenTuyChon(t.getNhomTuyChon(), t.getTenTuyChon())) {
            throw tuyChonDaTonTai();
        }
        t = tuyChonCauHinhRepository.save(t);
        return toTuyChonResponse(t, capNhatXeApDung(t, req.danhSachMaXe()));
    }

    @Transactional
    public TuyChonAdminResponse suaTuyChon(Integer maTuyChon, TuyChonRequest req) {
        TuyChonCauHinh t = timTuyChon(maTuyChon);
        TuyChonCauHinh moi = chuanHoaTuyChon(req);
        // kiểm tra trùng trước khi sửa entity đang quản lý, tránh Hibernate flush bản sửa rồi vướng khóa duy nhất của DB
        if (tuyChonCauHinhRepository.existsByNhomTuyChonAndTenTuyChonAndMaTuyChonNot(moi.getNhomTuyChon(), moi.getTenTuyChon(), maTuyChon)) {
            throw tuyChonDaTonTai();
        }
        t.setNhomTuyChon(moi.getNhomTuyChon());
        t.setTenNhomTuyChon(moi.getTenNhomTuyChon());
        t.setTenTuyChon(moi.getTenTuyChon());
        t.setThuocTinhPhu(moi.getThuocTinhPhu());
        t.setHinhAnh(moi.getHinhAnh());
        t.setGiaCongThem(moi.getGiaCongThem());
        t.setTrangThai(moi.getTrangThai());
        t = tuyChonCauHinhRepository.save(t);
        return toTuyChonResponse(t, capNhatXeApDung(t, req.danhSachMaXe()));
    }

    // Tùy chọn đã nằm trong bản cấu hình nào thì không xóa cứng mà chuyển sang AN (ẩn)
    @Transactional
    public XoaTuyChonResponse xoaTuyChon(Integer maTuyChon) {
        TuyChonCauHinh t = timTuyChon(maTuyChon);
        long dangDung = chiTietCauHinhRepository.demSoCauHinhDungTuyChon(maTuyChon);

        if (dangDung > 0) {
            t.setTrangThai(TrangThaiTuyChonCauHinh.AN);
            tuyChonCauHinhRepository.save(t);
            log.info("Tùy chọn {} đang dùng trong {} cấu hình nên chuyển sang AN", maTuyChon, dangDung);
            return new XoaTuyChonResponse(false,
                    "Tùy chọn đã nằm trong " + dangDung + " bản cấu hình nên được chuyển sang trạng thái ẩn thay vì xóa.");
        }

        xeTuyChonCauHinhRepository.deleteByTuyChonCauHinh_MaTuyChon(maTuyChon);
        tuyChonCauHinhRepository.delete(t);
        return new XoaTuyChonResponse(true, "Đã xóa tùy chọn.");
    }

    private TuyChonCauHinh timTuyChon(Integer maTuyChon) {
        return tuyChonCauHinhRepository.findById(maTuyChon)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy tùy chọn có id là: " + maTuyChon));
    }

    private ConflictException tuyChonDaTonTai() {
        return new ConflictException("Tùy chọn đã tồn tại");
    }

    private BadRequestException loiTuyChon(String message) {
        return new BadRequestException(message);
    }

    // Kiểm tra dữ liệu gửi lên rồi dựng entity mới (chưa lưu)
    private TuyChonCauHinh chuanHoaTuyChon(TuyChonRequest req) {
        if (req == null || req.nhomTuyChon() == null || !NHOM_TUY_CHON.containsKey(req.nhomTuyChon())) {
            throw loiTuyChon("Nhóm tùy chọn không hợp lệ");
        }
        String ten = req.tenTuyChon() == null ? "" : req.tenTuyChon().trim();
        if (ten.isEmpty() || ten.length() > 150) throw loiTuyChon("Tên tùy chọn là bắt buộc, tối đa 150 ký tự");

        String hinh = req.hinhAnh() == null ? "" : req.hinhAnh().trim();
        if (hinh.isEmpty() || hinh.length() > 255) throw loiTuyChon("Hình ảnh là bắt buộc, tối đa 255 ký tự");

        String phu = req.thuocTinhPhu() == null ? "" : req.thuocTinhPhu().trim();
        if (phu.length() > 150) throw loiTuyChon("Thuộc tính phụ tối đa 150 ký tự");

        if (req.giaCongThem() == null || req.giaCongThem().compareTo(BigInteger.ZERO) < 0) {
            throw loiTuyChon("Giá cộng thêm phải lớn hơn hoặc bằng 0");
        }

        TuyChonCauHinh t = new TuyChonCauHinh();
        t.setNhomTuyChon(req.nhomTuyChon());
        t.setTenNhomTuyChon(NHOM_TUY_CHON.get(req.nhomTuyChon()));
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
        List<XeTuyChonCauHinh> hienTai = xeTuyChonCauHinhRepository.findByTuyChonCauHinh_MaTuyChon(t.getMaTuyChon());
        Set<Integer> daCo = hienTai.stream().map(l -> l.getXeTuyChonCauHinhId().getMaXe()).collect(Collectors.toSet());

        xeTuyChonCauHinhRepository.deleteAll(hienTai.stream().filter(l -> !moi.contains(l.getXeTuyChonCauHinhId().getMaXe())).toList());

        Set<Integer> canThem = new TreeSet<>(moi);
        canThem.removeAll(daCo);
        List<Xe> danhSachXe = xeRepository.findAllById(canThem);
        if (danhSachXe.size() != canThem.size()) throw loiTuyChon("Có xe không tồn tại trong hệ thống");

        xeTuyChonCauHinhRepository.saveAll(danhSachXe.stream().map(xe -> {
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

    private TuyChonAdminResponse toTuyChonResponse(TuyChonCauHinh t, List<Integer> danhSachMaXe) {
        return toTuyChonResponse(t, danhSachMaXe, chiTietCauHinhRepository.demSoCauHinhDungTuyChon(t.getMaTuyChon()));
    }

    private TuyChonAdminResponse toTuyChonResponse(TuyChonCauHinh t, List<Integer> danhSachMaXe, long soCauHinhDangDung) {
        return new TuyChonAdminResponse(
                t.getMaTuyChon(), t.getNhomTuyChon(), t.getTenNhomTuyChon(), t.getTenTuyChon(), t.getThuocTinhPhu(),
                t.getHinhAnh(), t.getGiaCongThem(), t.getTrangThai(), danhSachMaXe, soCauHinhDangDung);
    }

    // Số bản cấu hình chứa từng tùy chọn: mỗi bản chỉ tính 1 lần cho mỗi tùy chọn (giống JSON_CONTAINS)
    private Map<Integer, Long> demCauHinhTheoTuyChon() {
        Map<Integer, Long> dem = new HashMap<>();
        for (String json : chiTietCauHinhRepository.findAllMaTuyChon()) {
            if (json == null) continue;
            Set<Integer> trongCauHinh = new HashSet<>();
            Matcher m = Pattern.compile("\\d+").matcher(json);
            while (m.find()) trongCauHinh.add(Integer.valueOf(m.group()));
            trongCauHinh.forEach(ma -> dem.merge(ma, 1L, Long::sum));
        }
        return dem;
    }
}
