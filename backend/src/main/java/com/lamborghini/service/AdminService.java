package com.lamborghini.service;

import com.lamborghini.dto.admin.danhMucXe.request.SearchDanhMucXeRequest;
import com.lamborghini.dto.admin.danhMucXe.response.DanhMucXeResponse;
import com.lamborghini.entity.TaiKhoan;
import com.lamborghini.entity.Xe;
import com.lamborghini.enums.VaiTro;
import com.lamborghini.exception.FieldValidationExcrption;
import com.lamborghini.repository.TaiKhoanRepository;
import com.lamborghini.repository.XeRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor

public class AdminService {

    private final XeRepository xeRepository;
    private final TaiKhoanRepository taiKhoanRepository;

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
        TaiKhoan tk = taiKhoanRepository.findByMaTaiKhoan(maKH);
        if(tk == null) {
            throw new FieldValidationExcrption("maTK","Không tìm thấy tài khoản của khách hàng để xóa");
        }

        if(tk.getVaiTro() != VaiTro.CUSTOMER) {
            throw new FieldValidationExcrption("maTK","Chỉ được phép xóa tài khoản của khách hàng, không được phép xóa dealer và admin");
        }
    }

}
