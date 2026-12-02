package com.lamborghini.service;

import com.lamborghini.dto.cauhinh.reponse.XeCauHinhResponse;
import com.lamborghini.dto.global.DongXeResponse;
import com.lamborghini.dto.global.HomeResponse;
import com.lamborghini.dto.global.TinTucResponse;
import com.lamborghini.entity.DongXe;
import com.lamborghini.entity.TinTuc;
import com.lamborghini.enums.TrangThaiDongXe;
import com.lamborghini.enums.TrangThaiTinTuc;
import com.lamborghini.exception.BadRequestException;
import com.lamborghini.repository.DongXeRepository;
import com.lamborghini.repository.ShowroomRepository;
import com.lamborghini.repository.TinTucRepository;
import com.lamborghini.repository.XeRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigInteger;
import java.util.List;

@Service
@RequiredArgsConstructor
public class HomeService {
    private static final int MAX_LIMIT = 12;
    private final XeRepository xeRepository;
    private final DongXeRepository dongXeRepository;
    private final TinTucRepository tinTucRepository;




    //UC001: getDongXeNoibat, getTinTucMoiNhat, getTrangChu

    @Transactional
    //Son: trả DTO thay cho entity DongXe
    public List<DongXeResponse> getDongXeNoiBat(int limit) {
        List<DongXe> listDongXe = dongXeRepository.findByNoiBatTrueAndTrangThaiOrderByTenDongXeAsc(TrangThaiDongXe.HIEN_THI,  PageRequest.of(0, gioiHan(limit)));
        return listDongXe.stream().map(DongXeResponse::from).toList();
    }

    @Transactional
    //Son: trả DTO thay cho entity TinTuc
    public List<TinTucResponse> getTinTucMoiNhat(int limit) {
        List<TinTuc> listTinTuc = tinTucRepository.findByTrangThaiOrderByNgayDangDesc(TrangThaiTinTuc.HIEN_THI, PageRequest.of(0, gioiHan(limit)));
        return listTinTuc.stream().map(TinTucResponse::from).toList();
    }

    public HomeResponse getTrangChu(int soDongXe, int soTinTuc) {
        return new HomeResponse(getDongXeNoiBat(soDongXe), getTinTucMoiNhat(soTinTuc));
    }


    @Transactional
    // UC007: tìm kiếm xe theo các tiêu chí có thể null gồm dòng xe, tên phiên bản và khoảng giá tiền
    //Son: trả DTO thay cho entity Xe
    public List<XeCauHinhResponse> searchDanhSachXeTheoDongXeAndTenPhienAndKhoangGiaDuocSapXep(Integer maDongXe, String keyword, BigInteger minPrice, BigInteger maxPrice) {

        if (minPrice != null && maxPrice != null && minPrice.compareTo(maxPrice) > 0) {
            throw new BadRequestException("Giá thấp nhất không được lớn hơn giá cao nhất");
        }

        return xeRepository.searchDanhSachXeTheoDongXeAndTenPhienAndKhoangGiaDuocSapXep(maDongXe, keyword, minPrice, maxPrice)
                .stream().map(XeCauHinhResponse::from).toList();

    }







    private int gioiHan(int limit) {
        return Math.max(1, Math.min(limit, MAX_LIMIT));
    }

}
