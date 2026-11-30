package com.lamborghini.service;

import com.lamborghini.dto.admin.danhMucXe.request.CapNhatXeRequest;
import com.lamborghini.dto.admin.danhMucXe.response.XeResponse;
import com.lamborghini.dto.configuration.ModelDetailResponse;
import com.lamborghini.entity.DongXe;
import com.lamborghini.entity.PhuTungCoBan;
import com.lamborghini.entity.Xe;
import com.lamborghini.enums.TrangThaiDongXe;
import com.lamborghini.exception.FieldValidationExcrption;
import com.lamborghini.repository.DongXeRepository;
import com.lamborghini.repository.PhuTungCoBanRepository;
import com.lamborghini.repository.XeRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor

public class ModelService {

    private final DongXeRepository dongXeRepository;
    private final XeRepository xeRepository;
    private final PhuTungCoBanRepository phuTungCoBanRepository;




    @Transactional
    public List<DongXe> getAllDongXe() {
        List<DongXe> listDongXe = dongXeRepository.findAllByTrangThaiOrderByTenDongXeAsc(TrangThaiDongXe.HIEN_THI);
        if(listDongXe.isEmpty()) {
            return List.of();
        }
        return listDongXe;
    }

    // api cho trang model detail của một xe cụ thể
    @Transactional
    public ModelDetailResponse getModelDetailTheoMaDongXe(Integer maDongXe) {
        Xe xe = xeRepository.findFirstByDongXe_MaDongXe(maDongXe);
        List<PhuTungCoBan> danhSachPhuTung = phuTungCoBanRepository.findByXe_MaXe(maDongXe);
        return new ModelDetailResponse(xe, danhSachPhuTung);
    }


     // Admin cập nhật thông tin xe theo mã xe cho phép cập nhật một phần các trường được thay đổi
     // @param maXe ID của xe cần cập nhật
     // @param request CapNhatXeRequest chứa thông tin mới
     // @return XeResponse thông tin xe sau khi cập nhật
    @Transactional
    public XeResponse capNhatXeMotPhan(Integer maXe, CapNhatXeRequest request) {
        Xe xe = xeRepository.findByMaXe(maXe);
        if(xe == null) {
            throw new FieldValidationExcrption("maXe","Không tìm thấy xe trùng khớp");
        }

        // Chỉ update các field không null
        if (request.tenPhienBan() != null && !request.tenPhienBan().isBlank()) {
            xe.setTenPhienBan(request.tenPhienBan());
        }

        if (request.giaKhoiDiem() != null) {
            xe.setGiaKhoiDiem(request.giaKhoiDiem());
        }

        if (request.dongCo() != null && !request.dongCo().isBlank()) {
            xe.setDongCo(request.dongCo());
        }

        if (request.congSuat() != null) {
            xe.setCongSuat(request.congSuat());
        }

        if (request.tocDoToiDa() != null) {
            xe.setTocDoToiDa(request.tocDoToiDa());
        }

        if (request.hinhAnh() != null) {
            xe.setHinhAnh(request.hinhAnh());
        }

        if (request.moTa() != null) {
            xe.setMoTa(request.moTa());
        }

        if (request.trangThai() != null) {
            xe.setTrangThai(request.trangThai());
        }

        if (request.giaToc() != null) {
            xe.setGiaToc(request.giaToc());
        }

        if (request.tocDoDongCo() != null) {
            xe.setTocDoDongCo(request.tocDoDongCo());
        }

        if (request.phanKhoi() != null) {
            xe.setPhanKhoi(request.phanKhoi());
        }

        Xe xeDuocCapNhat = xeRepository.save(xe);

        return new XeResponse(
                xeDuocCapNhat.getMaXe(),
                xeDuocCapNhat.getTenPhienBan(),
                xeDuocCapNhat.getGiaKhoiDiem(),
                xeDuocCapNhat.getDongCo(),
                xeDuocCapNhat.getCongSuat(),
                xeDuocCapNhat.getTocDoToiDa(),
                xeDuocCapNhat.getHinhAnh(),
                xeDuocCapNhat.getMoTa(),
                xeDuocCapNhat.getTrangThai(),
                xeDuocCapNhat.getDongXe().getMaDongXe(),
                xeDuocCapNhat.getDongXe().getTenDongXe(),
                xeDuocCapNhat.getGiaToc(),
                xeDuocCapNhat.getTocDoDongCo(),
                xeDuocCapNhat.getPhanKhoi()
        );
    }
}
