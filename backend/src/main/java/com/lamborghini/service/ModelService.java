package com.lamborghini.service;

import com.lamborghini.dto.admin.danhMucXe.request.CapNhatXeRequest;
import com.lamborghini.dto.admin.danhMucXe.response.XeResponse;
import com.lamborghini.dto.admin.danhMucXe.response.PhuTungResponse;
import com.lamborghini.dto.cauhinh.reponse.ModelDetailResponse;
import com.lamborghini.dto.cauhinh.reponse.XeCauHinhResponse;
import com.lamborghini.dto.global.DongXeResponse;
import com.lamborghini.entity.PhuTungCoBan;
import com.lamborghini.entity.Xe;
import com.lamborghini.enums.TrangThaiDongXe;
import com.lamborghini.exception.NotFoundException;
import com.lamborghini.repository.DongXeRepository;
import com.lamborghini.repository.PhuTungCoBanRepository;
import com.lamborghini.repository.XeRepository;
import com.lamborghini.service.AIAssistant.VectorIndexEvent;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor

public class ModelService {

    private final DongXeRepository dongXeRepository;
    private final XeRepository xeRepository;
    private final PhuTungCoBanRepository phuTungCoBanRepository;
    private final ApplicationEventPublisher eventPublisher;




    @Transactional
    //Son: trả DTO thay cho entity DongXe
    public List<DongXeResponse> getAllDongXe() {
        return dongXeRepository.findAllByTrangThaiOrderByTenDongXeAsc(TrangThaiDongXe.HIEN_THI)
                .stream().map(DongXeResponse::from).toList();
    }

    // api cho trang model detail của một xe cụ thể
    @Transactional
    public ModelDetailResponse getModelDetailTheoMaDongXe(Integer maDongXe) {
        // Phiên bản đại diện = phiên bản có maXe nhỏ nhất của dòng (Revuelto 1, Temerario 2, Huracán 3, Urus 8)
        Xe xe = xeRepository.findFirstByDongXe_MaDongXeOrderByMaXeAsc(maDongXe);
        if (xe == null) {
            throw new NotFoundException("maDongXe", "Không tìm thấy xe thuộc dòng xe này");
        }
        // Phụ tùng gắn với maXe, không phải maDongXe (Urus: maDongXe 4 nhưng maXe 8)
        List<PhuTungCoBan> danhSachPhuTung = phuTungCoBanRepository.findByXe_MaXe(xe.getMaXe());
        //Son: bọc DTO thay cho entity Xe / PhuTungCoBan
        return new ModelDetailResponse(
                XeCauHinhResponse.from(xe),
                danhSachPhuTung.stream()
                        .map(p -> new PhuTungResponse(p.getMaPhuTung(), p.getTenPhuTung(), p.getMoTa()))
                        .toList());
    }


     // Admin cập nhật thông tin xe theo mã xe cho phép cập nhật một phần các trường được thay đổi
     // @param maXe ID của xe cần cập nhật
     // @param request CapNhatXeRequest chứa thông tin mới
     // @return XeResponse thông tin xe sau khi cập nhật
    @Transactional
    public XeResponse capNhatXeMotPhan(Integer maXe, CapNhatXeRequest request) {
        Xe xe = xeRepository.findByMaXe(maXe);
        if(xe == null) {
            throw new NotFoundException("maXe", "Không tìm thấy xe trùng khớp");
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
        eventPublisher.publishEvent(VectorIndexEvent.upsert(VectorIndexEvent.EntityType.XE, xeDuocCapNhat.getMaXe()));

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
