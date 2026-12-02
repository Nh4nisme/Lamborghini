package com.lamborghini.service.authentication;

import com.lamborghini.dto.profile.request.UpdateProfileRequest;
import com.lamborghini.dto.taikhoan.reponse.TaiKhoanResponse;
import com.lamborghini.entity.TaiKhoan;
import com.lamborghini.enums.VaiTro;
import com.lamborghini.repository.TaiKhoanRepository;
import com.lamborghini.repository.NhanVienRepository;
import com.lamborghini.dto.profile.response.DealerProfileResponse;
import com.lamborghini.entity.NhanVien;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TaiKhoanService {

    private final TaiKhoanRepository taiKhoanRepository;
    private final NhanVienRepository nhanVienRepository;

    //Son - lấy danh sách tài khoản
    public List<TaiKhoanResponse> getDanhSachTaiKhoan() {
        return taiKhoanRepository.findAll().stream()
                .map(this::chuyenThanhResponse)
                .toList();
    } //Son

    //Son - lấy tài khoản theo mã
    public TaiKhoanResponse getTaiKhoanTheoMa(Integer maTaiKhoan) {
        TaiKhoan tk = taiKhoanRepository.findById(maTaiKhoan)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản"));
        return chuyenThanhResponse(tk);
    } //Son

    //Son - lấy danh sách User
    public List<TaiKhoanResponse> getDanhSachUser() {
        return taiKhoanRepository.findAllByVaiTro(VaiTro.CUSTOMER).stream()
                .map(this::chuyenThanhResponse)
                .toList();
    } //Son

    //Son - lấy User theo mã
    public TaiKhoanResponse getUserTheoMa(Integer maTaiKhoan) {
        TaiKhoan tk = taiKhoanRepository.findByMaTaiKhoanAndVaiTro(maTaiKhoan, VaiTro.CUSTOMER)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản"));
        return chuyenThanhResponse(tk);
    } //Son

    //Son - lấy danh sách Dealer
    public List<TaiKhoanResponse> getDanhSachDealer() {
        return taiKhoanRepository.findAllByVaiTro(VaiTro.DEALER).stream()
                .map(this::chuyenThanhResponse)
                .toList();
    } //Son

    //Son - lấy Dealer theo mã
    public TaiKhoanResponse getDealerTheoMa(Integer maTaiKhoan) {
        TaiKhoan tk = taiKhoanRepository.findByMaTaiKhoanAndVaiTro(maTaiKhoan, VaiTro.DEALER)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản"));
        return chuyenThanhResponse(tk);
    } //Son

    //Son - cập nhật User
    public TaiKhoanResponse updateUser(Integer maTaiKhoan, UpdateProfileRequest request) {
        TaiKhoan tk = taiKhoanRepository.findByMaTaiKhoanAndVaiTro(maTaiKhoan, VaiTro.CUSTOMER)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản USER"));
        
        if (request.hoTen() != null && !request.hoTen().isBlank()) {
            tk.setHoTen(request.hoTen().trim());
        }
        if (request.sdt() != null && !request.sdt().isBlank()) {
            tk.setSdt(request.sdt().trim());
        }
        
        taiKhoanRepository.save(tk);
        return chuyenThanhResponse(tk);
    }

    //Son - cập nhật Dealer
    public TaiKhoanResponse updateDealer(Integer maTaiKhoan, UpdateProfileRequest request) {
        TaiKhoan tk = taiKhoanRepository.findByMaTaiKhoanAndVaiTro(maTaiKhoan, VaiTro.DEALER)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản DEALER"));
        
        if (request.hoTen() != null && !request.hoTen().isBlank()) {
            tk.setHoTen(request.hoTen().trim());
        }
        if (request.sdt() != null && !request.sdt().isBlank()) {
            tk.setSdt(request.sdt().trim());
        }
        
        taiKhoanRepository.save(tk);
        return chuyenThanhResponse(tk);
    }

    // UC013/UC021: người đang đăng nhập tự sửa họ tên, số điện thoại của mình
    //Son - UC013/UC021: cập nhật profile của tôi
    public TaiKhoanResponse updateProfileCuaToi(Integer maTK, UpdateProfileRequest request) {
        TaiKhoan tk = taiKhoanRepository.findById(maTK)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Không tìm thấy tài khoản đang đăng nhập"));
        if (tk.getVaiTro() == VaiTro.DEALER) return updateDealer(maTK, request);
        if (tk.getVaiTro() == VaiTro.CUSTOMER) return updateUser(maTK, request);
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Tài khoản này không sửa hồ sơ tại đây");
    } //Son

    // UC021: hồ sơ Dealer kèm showroom thật lấy từ bảng nhan_vien
    @Transactional(readOnly = true)
    //Son - UC021: lấy profile Dealer
    public DealerProfileResponse getDealerProfile(Integer maTK) {
        NhanVien nv = nhanVienRepository.findByTaiKhoan_MaTaiKhoan(maTK);
        if (nv == null) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Tài khoản chưa được gán vào showroom nào");
        }
        TaiKhoan tk = nv.getTaiKhoan();
        return new DealerProfileResponse(tk.getMaTaiKhoan(), nv.getMaNV(), tk.getHoTen(), tk.getEmail(), tk.getSdt(),
                nv.getShowroom().getTenShowroom(), nv.getMoTaNgan());
    } //Son

    //Son - helper: chuyển entity sang DTO
    private TaiKhoanResponse chuyenThanhResponse(TaiKhoan tk) {
        return new TaiKhoanResponse(
                tk.getMaTaiKhoan(),
                tk.getHoTen(),
                tk.getEmail(),
                tk.getSdt(),
                tk.getVaiTro(),
                tk.getTrangThai(),
                tk.getNgayTao()
        );
    } //Son
}
