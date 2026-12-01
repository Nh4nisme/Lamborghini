package com.lamborghini.service;

import com.lamborghini.dto.admin.taiKhoan.response.CustomerResponseAll;
import com.lamborghini.dto.admin.danhMucXe.request.SearchDanhMucXeRequest;
import com.lamborghini.dto.admin.danhMucXe.response.DanhMucXeResponse;
import com.lamborghini.dto.admin.danhMucXe.response.PhuTungResponse;
import com.lamborghini.dto.admin.danhMucXe.response.XeChiTietResponse;
import com.lamborghini.dto.admin.taiKhoan.response.CustomersResponseShowroom;
import com.lamborghini.exception.NotFoundException;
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
import com.lamborghini.exception.FieldValidationExcrption;
import com.lamborghini.repository.*;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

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
    private final XeTuyChonCauHinhRepository xeTuyChonCauHinhRepository;

    // --------------- Chức năng danh mục xe --------------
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

    // admin lấy tất cả model có trạng thái HIEN_THi trong hệ thống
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
    public List<DanhMucXeResponse> searchXeCuaDanhMucXeAdmin(SearchDanhMucXeRequest req) {

        List<Xe> danhSachXe = xeRepository.searchXeCuaDanhMucXeAdmin(req.keyword());

        return danhSachXe.stream()
                .map(x -> new DanhMucXeResponse(
                        x.getTenPhienBan(),
                        String.format("MD-%03d", x.getMaXe()),
                        x.getDongCo(),
                        x.getTocDoToiDa(),
                        x.getTrangThai().toString()
                )).toList();

    }
    // admin Xóa tài khoản customer
    @Transactional
    public void xoaTaiKhoanKhachHang(Integer maKH) {
        //Kiểm tra tài khoản tồn tại
        TaiKhoan tk = taiKhoanRepository.findByMaTaiKhoan(maKH);
        if(tk == null) {
            throw new FieldValidationExcrption("maTK","Không tìm thấy tài khoản của khách hàng để xóa");
        }

        //Validate vai trò phải là CUSTOMER
        if(tk.getVaiTro() != VaiTro.CUSTOMER) {
            throw new FieldValidationExcrption("maTK","Chỉ được phép xóa tài khoản của khách hàng, không được phép xóa dealer và admin");
        }

        //Lấy thông tin KhachHang
        KhachHang kh = khachHangRepository.findByTaiKhoan_MaTaiKhoan(maKH);
        if(kh == null) {
            throw new FieldValidationExcrption("maTK","Không tìm thấy thông tin khách hàng cho tài khoản");
        }

        //Kiểm tra có lịch hẹn không
        boolean hasLichHens = lichHenRepository.existsByKhachHang_MaKhachHang(kh.getMaKhachHang());
        if (hasLichHens) {
            long soLichHen = lichHenRepository.countByKhachHang_MaKhachHang(kh.getMaKhachHang());
            log.warn("Không thể xóa customer {} - có {} lịch hẹn", maKH, soLichHen);
            throw new FieldValidationExcrption("maKH","Không thể xóa tài khoản này vì customer đã có %d yêu cầu báo giá/đặt chỗ trong hệ thống");
        }

        //Kiểm tra số lượng cấu hình
        long soCauHinh = cauHinhRepository.countByTaiKhoan_MaTaiKhoan(maKH);
        if (soCauHinh > 0) {
            log.info("Customer {} có {} cấu hình đã lưu - sẽ xóa cùng", maKH, soCauHinh);
        }

        //xóa theo cascade
        try {
            //Xóa các cấu hình đã lưu (cascade sẽ xóa ChiTietCauHinh)
            if (soCauHinh > 0) {
                List<CauHinh> danhSachCauHinh = cauHinhRepository.getAllByTaiKhoan_MaTaiKhoan(maKH);
                cauHinhRepository.deleteAll(danhSachCauHinh);
                log.info("Đã xóa {} cấu hình của customer {}", soCauHinh, maKH);
            }

            //Xóa KhachHang
            khachHangRepository.delete(kh);
            log.info("Đã xóa KhachHang với ID: {}", kh.getMaKhachHang());

            //Xóa TaiKhoan
            taiKhoanRepository.delete(tk);
            log.info("Đã xóa TaiKhoan với ID: {}", maKH);

            log.info("Xóa customer {} thành công", maKH);

        } catch (Exception e) {
            log.error("Lỗi khi xóa customer {}: {}", maKH, e.getMessage(), e);
            throw new RuntimeException("Lỗi khi xóa tài khoản: " + e.getMessage(), e);
        }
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
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Không thể xóa xe \"" + xe.getTenPhienBan() + "\" vì đang có "
                            + soLichHen + " yêu cầu/lịch hẹn và " + soCauHinh + " bản cấu hình sử dụng xe này");
        }

        // phu_tung_co_ban tự xóa theo (ON DELETE CASCADE), xe_tuy_chon_cau_hinh thì phải xóa tay
        xeTuyChonCauHinhRepository.deleteByXe_MaXe(maXe);
        xeRepository.delete(xe);
        log.info("Đã xóa xe với ID: {}", maXe);
    }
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
    // lấy các tài khoản có lịch hẹn với showroom được admin login quản lý
    public List<CustomersResponseShowroom> getAllTaiKhoanCoLichHenTaiCacShowroomDuocQuanLy(Integer maTKAdminQL) {

        return taiKhoanRepository.getAllTaiKhoanCoLichHenTaiCacShowroomDuocQuanLy(maTKAdminQL);

    }


}
