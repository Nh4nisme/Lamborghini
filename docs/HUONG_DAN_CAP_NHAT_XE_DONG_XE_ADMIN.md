# Hướng Dẫn Triển Khai Chức Năng Cập Nhật Xe & Dòng Xe (Admin)

## 📋 Tổng Quan

Tài liệu này mô tả chi tiết cách triển khai API cho phép admin cập nhật thông tin xe (Xe) và dòng xe (DongXe) trong hệ thống Lamborghini.

---

## 🏗️ Phân Tích Entity Hiện Tại

### 1. Entity DongXe

```java
@Entity
@Table(name = "dong_xe")
public class DongXe {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer maDongXe;              // Auto-generated, không được update
    
    private String tenDongXe;              // Có thể update
    private String danhMuc;                // Có thể update
    private String moTa;                   // Có thể update
    
    @Enumerated(EnumType.STRING)
    private TrangThaiDongXe trangThai;     // Có thể update (HIEN_THI, AN)
    
    private boolean noiBat;                // Có thể update
    private String hinhAnh;                // Có thể update
    
    @OneToMany(mappedBy = "dongXe")
    @JsonIgnore
    private List<Xe> danhSachXe;          // Relationship, không update trực tiếp
}
```

### 2. Entity Xe

```java
@Entity
@Table(name = "xe")
public class Xe {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer maXe;                  // Auto-generated, không được update
    
    private String tenPhienBan;            // Có thể update
    private BigInteger giaKhoiDiem;        // Có thể update
    private String dongCo;                 // Có thể update
    private Integer congSuat;              // Có thể update
    private Integer tocDoToiDa;            // Có thể update
    private String hinhAnh;                // Có thể update
    private String moTa;                   // Có thể update
    
    @Enumerated(EnumType.STRING)
    private TrangThaiXe trangThai;         // Có thể update (HIEN_THI, BAN_NHAP)
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ma_dong_xe")
    @JsonIgnore
    private DongXe dongXe;                 // Có thể update (thay đổi dòng xe)
    
    private Integer giaToc;                // Có thể update
    private Integer tocDoDongCo;           // Có thể update
    private Integer phanKhoi;              // Có thể update
    
    // Relationships
    @OneToMany(mappedBy = "xe")
    @JsonIgnore
    private List<XeTuyChonCauHinh> danhSachTuyChon;
    
    @OneToMany(mappedBy = "xe")
    @JsonIgnore
    private List<PhuTungCoBan> danhSachPhuTung;
    
    @OneToMany(mappedBy = "xe")
    @JsonIgnore
    private List<LichHen> danhSachLichHen;
    
    @OneToMany(mappedBy = "xe")
    @JsonIgnore
    private List<ChiTietCauHinh> danhSachChiTietCauHinh;
}
```

### 3. Enums

```java
// TrangThaiDongXe.java
public enum TrangThaiDongXe {
    HIEN_THI,  // Hiển thị trên website
    AN         // Ẩn
}

// TrangThaiXe.java
public enum TrangThaiXe {
    HIEN_THI,  // Hiển thị trên website
    BAN_NHAP   // Bản nháp, chưa công khai
}
```

---

## 📝 Phần 1: Cập Nhật Dòng Xe (DongXe)

### Bước 1.1: Tạo DTO Request

**Tạo file**: `backend/src/main/java/com/lamborghini/dto/admin/dongXe/request/CapNhatDongXeRequest.java`

```java
package com.lamborghini.dto.admin.dongXe.request;

import com.lamborghini.enums.TrangThaiDongXe;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * DTO cho việc cập nhật thông tin dòng xe
 * Tất cả các field đều optional vì có thể chỉ update một phần (partial update)
 * Hoặc có thể yêu cầu tất cả field (full update)
 */
public record CapNhatDongXeRequest(
        
        @NotBlank(message = "Tên dòng xe không được để trống")
        @Size(max = 100, message = "Tên dòng xe không được vượt quá 100 ký tự")
        String tenDongXe,
        
        @NotBlank(message = "Danh mục không được để trống")
        @Size(max = 50, message = "Danh mục không được vượt quá 50 ký tự")
        String danhMuc,
        
        @Size(max = 1000, message = "Mô tả không được vượt quá 1000 ký tự")
        String moTa,
        
        @NotNull(message = "Trạng thái không được để trống")
        TrangThaiDongXe trangThai,
        
        Boolean noiBat,
        
        @Size(max = 500, message = "URL hình ảnh không được vượt quá 500 ký tự")
        String hinhAnh
) {
}
```

**Lưu ý**: 
- Nếu muốn hỗ trợ partial update (chỉ update field được gửi lên), có thể bỏ `@NotNull`, `@NotBlank` và xử lý null check trong service
- Với full update, giữ nguyên validation như trên

### Bước 1.2: Thêm Method vào Service

**Cập nhật file**: `backend/src/main/java/com/lamborghini/service/ModelService.java`

```java
package com.lamborghini.service;

import com.lamborghini.dto.admin.dongXe.request.CapNhatDongXeRequest;
import com.lamborghini.dto.admin.dongXe.response.DongXeResponse;
import com.lamborghini.entity.DongXe;
import com.lamborghini.exception.NotFoundException;
import com.lamborghini.repository.DongXeRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ModelService {

    private final DongXeRepository dongXeRepository;
    private final XeRepository xeRepository;
    private final PhuTungCoBanRepository phuTungCoBanRepository;

    // ... các method hiện có ...

    /**
     * Admin cập nhật thông tin dòng xe theo mã dòng xe
     * 
     * @param maDongXe ID của dòng xe cần cập nhật
     * @param request CapNhatDongXeRequest chứa thông tin mới
     * @return DongXeResponse thông tin dòng xe sau khi cập nhật
     * @throws NotFoundException nếu không tìm thấy dòng xe
     */
    @Transactional
    public DongXeResponse capNhatDongXe(Integer maDongXe, CapNhatDongXeRequest request) {
        
        // Tìm dòng xe theo ID
        DongXe dongXe = dongXeRepository.findById(maDongXe)
                .orElseThrow(() -> new NotFoundException(
                    "Không tìm thấy dòng xe với mã: " + maDongXe
                ));
        
        // Cập nhật các field
        dongXe.setTenDongXe(request.tenDongXe());
        dongXe.setDanhMuc(request.danhMuc());
        dongXe.setMoTa(request.moTa());
        dongXe.setTrangThai(request.trangThai());
        
        // Xử lý noiBat (nếu null thì giữ nguyên giá trị cũ)
        if (request.noiBat() != null) {
            dongXe.setNoiBat(request.noiBat());
        }
        
        dongXe.setHinhAnh(request.hinhAnh());
        
        // JPA tự động save khi transaction commit (dirty checking)
        // Nhưng có thể gọi save() để rõ ràng
        DongXe updatedDongXe = dongXeRepository.save(dongXe);
        
        // Chuyển đổi sang Response DTO
        return new DongXeResponse(
                updatedDongXe.getMaDongXe(),
                updatedDongXe.getTenDongXe(),
                updatedDongXe.getDanhMuc(),
                updatedDongXe.getMoTa(),
                updatedDongXe.getTrangThai(),
                updatedDongXe.isNoiBat(),
                updatedDongXe.getHinhAnh()
        );
    }
    
    /**
     * Version hỗ trợ partial update (optional)
     * Chỉ update các field không null
     */
    @Transactional
    public DongXeResponse capNhatDongXePartial(Integer maDongXe, CapNhatDongXeRequest request) {
        
        DongXe dongXe = dongXeRepository.findById(maDongXe)
                .orElseThrow(() -> new NotFoundException(
                    "Không tìm thấy dòng xe với mã: " + maDongXe
                ));
        
        // Chỉ update field nào không null
        if (request.tenDongXe() != null && !request.tenDongXe().isBlank()) {
            dongXe.setTenDongXe(request.tenDongXe());
        }
        
        if (request.danhMuc() != null && !request.danhMuc().isBlank()) {
            dongXe.setDanhMuc(request.danhMuc());
        }
        
        if (request.moTa() != null) {
            dongXe.setMoTa(request.moTa());
        }
        
        if (request.trangThai() != null) {
            dongXe.setTrangThai(request.trangThai());
        }
        
        if (request.noiBat() != null) {
            dongXe.setNoiBat(request.noiBat());
        }
        
        if (request.hinhAnh() != null) {
            dongXe.setHinhAnh(request.hinhAnh());
        }
        
        DongXe updatedDongXe = dongXeRepository.save(dongXe);
        
        return new DongXeResponse(
                updatedDongXe.getMaDongXe(),
                updatedDongXe.getTenDongXe(),
                updatedDongXe.getDanhMuc(),
                updatedDongXe.getMoTa(),
                updatedDongXe.getTrangThai(),
                updatedDongXe.isNoiBat(),
                updatedDongXe.getHinhAnh()
        );
    }
}
```

**Giải thích**:
- `findById()` trả về `Optional<DongXe>`, dùng `orElseThrow()` để throw exception nếu không tìm thấy
- JPA có cơ chế "dirty checking": tự động detect thay đổi và update khi transaction commit
- Nhưng vẫn nên gọi `save()` để rõ ràng và nhất quán

### Bước 1.3: Thêm Endpoint vào Controller

**Cập nhật file**: `backend/src/main/java/com/lamborghini/controller/ModelController.java`

```java
package com.lamborghini.controller;

import com.lamborghini.dto.admin.dongXe.request.CapNhatDongXeRequest;
import com.lamborghini.dto.admin.dongXe.request.ThemDongXeRequest;
import com.lamborghini.dto.admin.dongXe.response.DongXeResponse;
import com.lamborghini.dto.configuration.ModelDetailResponse;
import com.lamborghini.entity.DongXe;
import com.lamborghini.service.ModelService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/model")
@RequiredArgsConstructor
public class ModelController {
    
    private final ModelService modelService;

    // ... các endpoint hiện có ...

    /**
     * API cho phép admin cập nhật thông tin dòng xe
     * 
     * @param maDongXe ID của dòng xe cần cập nhật
     * @param request CapNhatDongXeRequest được validate
     * @return ResponseEntity chứa DongXeResponse và status 200
     */
    @PutMapping("/admin/models/{maDongXe}")
    public ResponseEntity<DongXeResponse> capNhatDongXe(
            @PathVariable Integer maDongXe,
            @Valid @RequestBody CapNhatDongXeRequest request
    ) {
        DongXeResponse response = modelService.capNhatDongXe(maDongXe, request);
        return ResponseEntity.ok(response);
    }
    
    /**
     * API cho partial update (optional)
     * Sử dụng PATCH thay vì PUT
     */
    @PatchMapping("/admin/models/{maDongXe}")
    public ResponseEntity<DongXeResponse> capNhatDongXePartial(
            @PathVariable Integer maDongXe,
            @RequestBody CapNhatDongXeRequest request
    ) {
        DongXeResponse response = modelService.capNhatDongXePartial(maDongXe, request);
        return ResponseEntity.ok(response);
    }
}
```

**Phân biệt PUT vs PATCH**:
- **PUT**: Full update, yêu cầu gửi tất cả field (idempotent)
- **PATCH**: Partial update, chỉ gửi field muốn thay đổi

---

## 📝 Phần 2: Cập Nhật Xe (Xe)

### Bước 2.1: Tạo DTO Request

**Tạo file**: `backend/src/main/java/com/lamborghini/dto/admin/xe/request/CapNhatXeRequest.java`

```java
package com.lamborghini.dto.admin.xe.request;

import com.lamborghini.enums.TrangThaiXe;
import jakarta.validation.constraints.*;

import java.math.BigInteger;

/**
 * DTO cho việc cập nhật thông tin xe
 */
public record CapNhatXeRequest(
        
        @NotBlank(message = "Tên phiên bản không được để trống")
        @Size(max = 100, message = "Tên phiên bản không được vượt quá 100 ký tự")
        String tenPhienBan,
        
        @NotNull(message = "Giá khởi điểm không được để trống")
        @Min(value = 0, message = "Giá khởi điểm phải lớn hơn hoặc bằng 0")
        BigInteger giaKhoiDiem,
        
        @NotBlank(message = "Thông tin động cơ không được để trống")
        @Size(max = 100, message = "Thông tin động cơ không được vượt quá 100 ký tự")
        String dongCo,
        
        @NotNull(message = "Công suất không được để trống")
        @Min(value = 0, message = "Công suất phải lớn hơn hoặc bằng 0")
        Integer congSuat,
        
        @NotNull(message = "Tốc độ tối đa không được để trống")
        @Min(value = 0, message = "Tốc độ tối đa phải lớn hơn hoặc bằng 0")
        Integer tocDoToiDa,
        
        @Size(max = 500, message = "URL hình ảnh không được vượt quá 500 ký tự")
        String hinhAnh,
        
        @Size(max = 2000, message = "Mô tả không được vượt quá 2000 ký tự")
        String moTa,
        
        @NotNull(message = "Trạng thái không được để trống")
        TrangThaiXe trangThai,
        
        @NotNull(message = "Mã dòng xe không được để trống")
        @Min(value = 1, message = "Mã dòng xe không hợp lệ")
        Integer maDongXe,
        
        @Min(value = 0, message = "Gia tốc phải lớn hơn hoặc bằng 0")
        Integer giaToc,
        
        @Min(value = 0, message = "Tốc độ động cơ phải lớn hơn hoặc bằng 0")
        Integer tocDoDongCo,
        
        @Min(value = 0, message = "Phân khối phải lớn hơn hoặc bằng 0")
        Integer phanKhoi
) {
}
```

### Bước 2.2: Tạo DTO Response

**Tạo file**: `backend/src/main/java/com/lamborghini/dto/admin/xe/response/XeResponse.java`

```java
package com.lamborghini.dto.admin.xe.response;

import com.lamborghini.enums.TrangThaiXe;

import java.math.BigInteger;

public record XeResponse(
        Integer maXe,
        String tenPhienBan,
        BigInteger giaKhoiDiem,
        String dongCo,
        Integer congSuat,
        Integer tocDoToiDa,
        String hinhAnh,
        String moTa,
        TrangThaiXe trangThai,
        Integer maDongXe,
        String tenDongXe,
        Integer giaToc,
        Integer tocDoDongCo,
        Integer phanKhoi
) {
}
```

### Bước 2.3: Thêm Method vào Service

**Cập nhật file**: `backend/src/main/java/com/lamborghini/service/ModelService.java`

```java
import com.lamborghini.dto.admin.xe.request.CapNhatXeRequest;
import com.lamborghini.dto.admin.xe.response.XeResponse;

@Service
@RequiredArgsConstructor
public class ModelService {

    private final DongXeRepository dongXeRepository;
    private final XeRepository xeRepository;
    private final PhuTungCoBanRepository phuTungCoBanRepository;

    // ... các method hiện có ...

    /**
     * Admin cập nhật thông tin xe theo mã xe
     * 
     * @param maXe ID của xe cần cập nhật
     * @param request CapNhatXeRequest chứa thông tin mới
     * @return XeResponse thông tin xe sau khi cập nhật
     * @throws NotFoundException nếu không tìm thấy xe hoặc dòng xe
     */
    @Transactional
    public XeResponse capNhatXe(Integer maXe, CapNhatXeRequest request) {
        
        // Tìm xe theo ID
        Xe xe = xeRepository.findById(maXe)
                .orElseThrow(() -> new NotFoundException(
                    "Không tìm thấy xe với mã: " + maXe
                ));
        
        // Kiểm tra dòng xe có tồn tại không
        DongXe dongXe = dongXeRepository.findById(request.maDongXe())
                .orElseThrow(() -> new NotFoundException(
                    "Không tìm thấy dòng xe với mã: " + request.maDongXe()
                ));
        
        // Cập nhật thông tin cơ bản
        xe.setTenPhienBan(request.tenPhienBan());
        xe.setGiaKhoiDiem(request.giaKhoiDiem());
        xe.setDongCo(request.dongCo());
        xe.setCongSuat(request.congSuat());
        xe.setTocDoToiDa(request.tocDoToiDa());
        xe.setHinhAnh(request.hinhAnh());
        xe.setMoTa(request.moTa());
        xe.setTrangThai(request.trangThai());
        
        // Cập nhật dòng xe (nếu thay đổi)
        xe.setDongXe(dongXe);
        
        // Cập nhật các thông số kỹ thuật
        xe.setGiaToc(request.giaToc());
        xe.setTocDoDongCo(request.tocDoDongCo());
        xe.setPhanKhoi(request.phanKhoi());
        
        // Lưu vào database
        Xe updatedXe = xeRepository.save(xe);
        
        // Chuyển đổi sang Response DTO
        return new XeResponse(
                updatedXe.getMaXe(),
                updatedXe.getTenPhienBan(),
                updatedXe.getGiaKhoiDiem(),
                updatedXe.getDongCo(),
                updatedXe.getCongSuat(),
                updatedXe.getTocDoToiDa(),
                updatedXe.getHinhAnh(),
                updatedXe.getMoTa(),
                updatedXe.getTrangThai(),
                updatedXe.getDongXe().getMaDongXe(),
                updatedXe.getDongXe().getTenDongXe(),
                updatedXe.getGiaToc(),
                updatedXe.getTocDoDongCo(),
                updatedXe.getPhanKhoi()
        );
    }
    
    /**
     * Version hỗ trợ partial update cho Xe (optional)
     */
    @Transactional
    public XeResponse capNhatXePartial(Integer maXe, CapNhatXeRequest request) {
        
        Xe xe = xeRepository.findById(maXe)
                .orElseThrow(() -> new NotFoundException(
                    "Không tìm thấy xe với mã: " + maXe
                ));
        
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
        
        // Cập nhật dòng xe nếu có thay đổi
        if (request.maDongXe() != null) {
            DongXe dongXe = dongXeRepository.findById(request.maDongXe())
                    .orElseThrow(() -> new NotFoundException(
                        "Không tìm thấy dòng xe với mã: " + request.maDongXe()
                    ));
            xe.setDongXe(dongXe);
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
        
        Xe updatedXe = xeRepository.save(xe);
        
        return new XeResponse(
                updatedXe.getMaXe(),
                updatedXe.getTenPhienBan(),
                updatedXe.getGiaKhoiDiem(),
                updatedXe.getDongCo(),
                updatedXe.getCongSuat(),
                updatedXe.getTocDoToiDa(),
                updatedXe.getHinhAnh(),
                updatedXe.getMoTa(),
                updatedXe.getTrangThai(),
                updatedXe.getDongXe().getMaDongXe(),
                updatedXe.getDongXe().getTenDongXe(),
                updatedXe.getGiaToc(),
                updatedXe.getTocDoDongCo(),
                updatedXe.getPhanKhoi()
        );
    }
}
```

### Bước 2.4: Thêm Endpoint vào Controller

**Có 2 options**:

#### Option 1: Thêm vào ModelController

```java
@RestController
@RequestMapping("/api/model")
@RequiredArgsConstructor
public class ModelController {
    
    private final ModelService modelService;

    // ... các endpoint hiện có ...

    /**
     * API cho phép admin cập nhật thông tin xe
     */
    @PutMapping("/admin/cars/{maXe}")
    public ResponseEntity<XeResponse> capNhatXe(
            @PathVariable Integer maXe,
            @Valid @RequestBody CapNhatXeRequest request
    ) {
        XeResponse response = modelService.capNhatXe(maXe, request);
        return ResponseEntity.ok(response);
    }
    
    /**
     * API cho partial update xe (optional)
     */
    @PatchMapping("/admin/cars/{maXe}")
    public ResponseEntity<XeResponse> capNhatXePartial(
            @PathVariable Integer maXe,
            @RequestBody CapNhatXeRequest request
    ) {
        XeResponse response = modelService.capNhatXePartial(maXe, request);
        return ResponseEntity.ok(response);
    }
}
```

#### Option 2: Thêm vào AdminController (Recommended)

**Cập nhật file**: `backend/src/main/java/com/lamborghini/controller/AdminController.java`

```java
package com.lamborghini.controller;

import com.lamborghini.dto.admin.dongXe.request.CapNhatDongXeRequest;
import com.lamborghini.dto.admin.dongXe.response.DongXeResponse;
import com.lamborghini.dto.admin.xe.request.CapNhatXeRequest;
import com.lamborghini.dto.admin.xe.response.XeResponse;
import com.lamborghini.service.AdminService;
import com.lamborghini.service.ModelService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final ModelService modelService;

    // ... các endpoint hiện có ...

    // ============ Quản lý Dòng Xe ============
    
    /**
     * Cập nhật thông tin dòng xe
     * PUT /api/admin/dong-xe/{maDongXe}
     */
    @PutMapping("/dong-xe/{maDongXe}")
    public ResponseEntity<DongXeResponse> capNhatDongXe(
            @PathVariable Integer maDongXe,
            @Valid @RequestBody CapNhatDongXeRequest request
    ) {
        DongXeResponse response = modelService.capNhatDongXe(maDongXe, request);
        return ResponseEntity.ok(response);
    }
    
    /**
     * Cập nhật một phần thông tin dòng xe
     * PATCH /api/admin/dong-xe/{maDongXe}
     */
    @PatchMapping("/dong-xe/{maDongXe}")
    public ResponseEntity<DongXeResponse> capNhatDongXePartial(
            @PathVariable Integer maDongXe,
            @RequestBody CapNhatDongXeRequest request
    ) {
        DongXeResponse response = modelService.capNhatDongXePartial(maDongXe, request);
        return ResponseEntity.ok(response);
    }
    
    // ============ Quản lý Xe ============
    
    /**
     * Cập nhật thông tin xe
     * PUT /api/admin/xe/{maXe}
     */
    @PutMapping("/xe/{maXe}")
    public ResponseEntity<XeResponse> capNhatXe(
            @PathVariable Integer maXe,
            @Valid @RequestBody CapNhatXeRequest request
    ) {
        XeResponse response = modelService.capNhatXe(maXe, request);
        return ResponseEntity.ok(response);
    }
    
    /**
     * Cập nhật một phần thông tin xe
     * PATCH /api/admin/xe/{maXe}
     */
    @PatchMapping("/xe/{maXe}")
    public ResponseEntity<XeResponse> capNhatXePartial(
            @PathVariable Integer maXe,
            @RequestBody CapNhatXeRequest request
    ) {
        XeResponse response = modelService.capNhatXePartial(maXe, request);
        return ResponseEntity.ok(response);
    }
}
```

---

## 🧪 Testing

### 1. Test Cập Nhật Dòng Xe

**Endpoint**: `PUT http://localhost:8080/api/admin/dong-xe/1`

**Headers**:
```
Content-Type: application/json
Authorization: Bearer <admin_token>
```

**Body (Full Update)**:
```json
{
    "tenDongXe": "Revuelto Limited Edition",
    "danhMuc": "Super Sports Car",
    "moTa": "Phiên bản giới hạn của siêu xe hybrid Revuelto",
    "trangThai": "HIEN_THI",
    "noiBat": true,
    "hinhAnh": "/images/dongxe/revuelto-limited.jpg"
}
```

**Expected Response (200 OK)**:
```json
{
    "maDongXe": 1,
    "tenDongXe": "Revuelto Limited Edition",
    "danhMuc": "Super Sports Car",
    "moTa": "Phiên bản giới hạn của siêu xe hybrid Revuelto",
    "trangThai": "HIEN_THI",
    "noiBat": true,
    "hinhAnh": "/images/dongxe/revuelto-limited.jpg"
}
```

**Partial Update với PATCH**:

**Endpoint**: `PATCH http://localhost:8080/api/admin/dong-xe/1`

**Body (Chỉ update trangThai và noiBat)**:
```json
{
    "trangThai": "AN",
    "noiBat": false
}
```

### 2. Test Cập Nhật Xe

**Endpoint**: `PUT http://localhost:8080/api/admin/xe/5`

**Body (Full Update)**:
```json
{
    "tenPhienBan": "Huracán Tecnica",
    "giaKhoiDiem": 7500000000,
    "dongCo": "V10 5.2L Naturally Aspirated",
    "congSuat": 640,
    "tocDoToiDa": 325,
    "hinhAnh": "/images/xe/huracan-tecnica.jpg",
    "moTa": "Phiên bản Tecnica với khí động học tối ưu",
    "trangThai": "HIEN_THI",
    "maDongXe": 2,
    "giaToc": 29,
    "tocDoDongCo": 8500,
    "phanKhoi": 5204
}
```

**Expected Response (200 OK)**:
```json
{
    "maXe": 5,
    "tenPhienBan": "Huracán Tecnica",
    "giaKhoiDiem": 7500000000,
    "dongCo": "V10 5.2L Naturally Aspirated",
    "congSuat": 640,
    "tocDoToiDa": 325,
    "hinhAnh": "/images/xe/huracan-tecnica.jpg",
    "moTa": "Phiên bản Tecnica với khí động học tối ưu",
    "trangThai": "HIEN_THI",
    "maDongXe": 2,
    "tenDongXe": "Huracán",
    "giaToc": 29,
    "tocDoDongCo": 8500,
    "phanKhoi": 5204
}
```

### 3. Test Error Cases

**Case 1: Xe không tồn tại**

**Request**: `PUT http://localhost:8080/api/admin/xe/999`

**Expected Response (404 Not Found)**:
```json
{
    "message": "Không tìm thấy xe với mã: 999",
    "timestamp": "2026-11-30T10:15:00",
    "status": 404
}
```

**Case 2: Dòng xe không tồn tại khi update xe**

**Request**: `PUT http://localhost:8080/api/admin/xe/5`

**Body**:
```json
{
    "tenPhienBan": "Test",
    "giaKhoiDiem": 1000000,
    "dongCo": "V10",
    "congSuat": 500,
    "tocDoToiDa": 300,
    "trangThai": "HIEN_THI",
    "maDongXe": 999
}
```

**Expected Response (404 Not Found)**:
```json
{
    "message": "Không tìm thấy dòng xe với mã: 999",
    "timestamp": "2026-11-30T10:15:00",
    "status": 404
}
```

**Case 3: Validation Error**

**Request**: `PUT http://localhost:8080/api/admin/xe/5`

**Body**:
```json
{
    "tenPhienBan": "",
    "giaKhoiDiem": -1000,
    "congSuat": -500
}
```

**Expected Response (400 Bad Request)**:
```json
{
    "tenPhienBan": "Tên phiên bản không được để trống",
    "giaKhoiDiem": "Giá khởi điểm phải lớn hơn hoặc bằng 0",
    "congSuat": "Công suất phải lớn hơn hoặc bằng 0",
    "dongCo": "Thông tin động cơ không được để trống",
    "tocDoToiDa": "Tốc độ tối đa không được để trống"
}
```

---

## 🔐 Xử Lý Exception

### Tạo Custom Exception

**Tạo file**: `backend/src/main/java/com/lamborghini/exception/NotFoundException.java` (nếu chưa có)

```java
package com.lamborghini.exception;

public class NotFoundException extends RuntimeException {
    public NotFoundException(String message) {
        super(message);
    }
}
```

### Cập Nhật Global Exception Handler

**Cập nhật file**: `backend/src/main/java/com/lamborghini/exception/GlobalExceptionHandler.java`

```java
package com.lamborghini.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {
    
    /**
     * Xử lý validation errors
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, String> handleValidationExceptions(
            MethodArgumentNotValidException ex
    ) {
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach((error) -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            errors.put(fieldName, errorMessage);
        });
        return errors;
    }
    
    /**
     * Xử lý NotFoundException
     */
    @ExceptionHandler(NotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleNotFoundException(
            NotFoundException ex
    ) {
        Map<String, Object> body = new HashMap<>();
        body.put("message", ex.getMessage());
        body.put("timestamp", LocalDateTime.now());
        body.put("status", HttpStatus.NOT_FOUND.value());
        
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(body);
    }
    
    /**
     * Xử lý các exception chung
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGenericException(
            Exception ex
    ) {
        Map<String, Object> body = new HashMap<>();
        body.put("message", "Đã xảy ra lỗi hệ thống");
        body.put("details", ex.getMessage());
        body.put("timestamp", LocalDateTime.now());
        body.put("status", HttpStatus.INTERNAL_SERVER_ERROR.value());
        
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(body);
    }
}
```

---

## 📊 Unit Testing

### Test Service - Cập Nhật Dòng Xe

**Tạo file**: `backend/src/test/java/com/lamborghini/service/ModelServiceUpdateTest.java`

```java
package com.lamborghini.service;

import com.lamborghini.dto.admin.dongXe.request.CapNhatDongXeRequest;
import com.lamborghini.dto.admin.dongXe.response.DongXeResponse;
import com.lamborghini.entity.DongXe;
import com.lamborghini.enums.TrangThaiDongXe;
import com.lamborghini.exception.NotFoundException;
import com.lamborghini.repository.DongXeRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ModelServiceUpdateTest {

    @Mock
    private DongXeRepository dongXeRepository;

    @InjectMocks
    private ModelService modelService;

    @Test
    void capNhatDongXe_ThanhCong() {
        // Given
        Integer maDongXe = 1;
        
        DongXe existingDongXe = new DongXe();
        existingDongXe.setMaDongXe(maDongXe);
        existingDongXe.setTenDongXe("Revuelto");
        existingDongXe.setDanhMuc("Super Sports Car");
        existingDongXe.setTrangThai(TrangThaiDongXe.AN);
        existingDongXe.setNoiBat(false);
        
        CapNhatDongXeRequest request = new CapNhatDongXeRequest(
                "Revuelto Limited Edition",
                "Super Sports Car",
                "Phiên bản giới hạn",
                TrangThaiDongXe.HIEN_THI,
                true,
                "/images/revuelto-limited.jpg"
        );
        
        when(dongXeRepository.findById(maDongXe)).thenReturn(Optional.of(existingDongXe));
        when(dongXeRepository.save(any(DongXe.class))).thenReturn(existingDongXe);

        // When
        DongXeResponse response = modelService.capNhatDongXe(maDongXe, request);

        // Then
        assertThat(response).isNotNull();
        assertThat(response.tenDongXe()).isEqualTo("Revuelto Limited Edition");
        assertThat(response.trangThai()).isEqualTo(TrangThaiDongXe.HIEN_THI);
        assertThat(response.noiBat()).isTrue();
        
        verify(dongXeRepository, times(1)).findById(maDongXe);
        verify(dongXeRepository, times(1)).save(any(DongXe.class));
    }

    @Test
    void capNhatDongXe_KhongTimThay_ThrowNotFoundException() {
        // Given
        Integer maDongXe = 999;
        CapNhatDongXeRequest request = new CapNhatDongXeRequest(
                "Test",
                "Test",
                "Test",
                TrangThaiDongXe.AN,
                false,
                null
        );
        
        when(dongXeRepository.findById(maDongXe)).thenReturn(Optional.empty());

        // When & Then
        assertThatThrownBy(() -> modelService.capNhatDongXe(maDongXe, request))
                .isInstanceOf(NotFoundException.class)
                .hasMessageContaining("Không tìm thấy dòng xe với mã: 999");
        
        verify(dongXeRepository, times(1)).findById(maDongXe);
        verify(dongXeRepository, never()).save(any(DongXe.class));
    }
}
```

### Test Service - Cập Nhật Xe

```java
package com.lamborghini.service;

import com.lamborghini.dto.admin.xe.request.CapNhatXeRequest;
import com.lamborghini.dto.admin.xe.response.XeResponse;
import com.lamborghini.entity.DongXe;
import com.lamborghini.entity.Xe;
import com.lamborghini.enums.TrangThaiDongXe;
import com.lamborghini.enums.TrangThaiXe;
import com.lamborghini.exception.NotFoundException;
import com.lamborghini.repository.DongXeRepository;
import com.lamborghini.repository.XeRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigInteger;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ModelServiceUpdateXeTest {

    @Mock
    private XeRepository xeRepository;

    @Mock
    private DongXeRepository dongXeRepository;

    @InjectMocks
    private ModelService modelService;

    @Test
    void capNhatXe_ThanhCong() {
        // Given
        Integer maXe = 5;
        Integer maDongXe = 2;
        
        DongXe dongXe = new DongXe();
        dongXe.setMaDongXe(maDongXe);
        dongXe.setTenDongXe("Huracán");
        
        Xe existingXe = new Xe();
        existingXe.setMaXe(maXe);
        existingXe.setTenPhienBan("Huracán EVO");
        existingXe.setDongXe(dongXe);
        
        CapNhatXeRequest request = new CapNhatXeRequest(
                "Huracán Tecnica",
                new BigInteger("7500000000"),
                "V10 5.2L",
                640,
                325,
                "/images/huracan-tecnica.jpg",
                "Phiên bản Tecnica",
                TrangThaiXe.HIEN_THI,
                maDongXe,
                29,
                8500,
                5204
        );
        
        when(xeRepository.findById(maXe)).thenReturn(Optional.of(existingXe));
        when(dongXeRepository.findById(maDongXe)).thenReturn(Optional.of(dongXe));
        when(xeRepository.save(any(Xe.class))).thenReturn(existingXe);

        // When
        XeResponse response = modelService.capNhatXe(maXe, request);

        // Then
        assertThat(response).isNotNull();
        assertThat(response.tenPhienBan()).isEqualTo("Huracán Tecnica");
        assertThat(response.congSuat()).isEqualTo(640);
        assertThat(response.maDongXe()).isEqualTo(maDongXe);
        
        verify(xeRepository, times(1)).findById(maXe);
        verify(dongXeRepository, times(1)).findById(maDongXe);
        verify(xeRepository, times(1)).save(any(Xe.class));
    }

    @Test
    void capNhatXe_XeKhongTonTai_ThrowNotFoundException() {
        // Given
        Integer maXe = 999;
        CapNhatXeRequest request = new CapNhatXeRequest(
                "Test",
                BigInteger.ZERO,
                "Test",
                100,
                200,
                null,
                null,
                TrangThaiXe.BAN_NHAP,
                1,
                null,
                null,
                null
        );
        
        when(xeRepository.findById(maXe)).thenReturn(Optional.empty());

        // When & Then
        assertThatThrownBy(() -> modelService.capNhatXe(maXe, request))
                .isInstanceOf(NotFoundException.class)
                .hasMessageContaining("Không tìm thấy xe với mã: 999");
    }

    @Test
    void capNhatXe_DongXeKhongTonTai_ThrowNotFoundException() {
        // Given
        Integer maXe = 5;
        Integer maDongXeKhongTonTai = 999;
        
        Xe existingXe = new Xe();
        existingXe.setMaXe(maXe);
        
        CapNhatXeRequest request = new CapNhatXeRequest(
                "Test",
                BigInteger.ZERO,
                "Test",
                100,
                200,
                null,
                null,
                TrangThaiXe.BAN_NHAP,
                maDongXeKhongTonTai,
                null,
                null,
                null
        );
        
        when(xeRepository.findById(maXe)).thenReturn(Optional.of(existingXe));
        when(dongXeRepository.findById(maDongXeKhongTonTai)).thenReturn(Optional.empty());

        // When & Then
        assertThatThrownBy(() -> modelService.capNhatXe(maXe, request))
                .isInstanceOf(NotFoundException.class)
                .hasMessageContaining("Không tìm thấy dòng xe với mã: 999");
    }
}
```

---

## 🎨 Frontend Integration

### React Hook - Cập Nhật Dòng Xe

```typescript
// hooks/useDongXe.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';

interface CapNhatDongXeRequest {
    tenDongXe: string;
    danhMuc: string;
    moTa?: string;
    trangThai: 'HIEN_THI' | 'AN';
    noiBat?: boolean;
    hinhAnh?: string;
}

export const useCapNhatDongXe = () => {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: async ({ 
            maDongXe, 
            data 
        }: { 
            maDongXe: number; 
            data: CapNhatDongXeRequest 
        }) => {
            const response = await fetch(`/api/admin/dong-xe/${maDongXe}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${getToken()}`
                },
                body: JSON.stringify(data)
            });
            
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Cập nhật dòng xe thất bại');
            }
            
            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['dongXe'] });
        }
    });
};

// Partial update với PATCH
export const useCapNhatDongXePartial = () => {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: async ({ 
            maDongXe, 
            data 
        }: { 
            maDongXe: number; 
            data: Partial<CapNhatDongXeRequest> 
        }) => {
            const response = await fetch(`/api/admin/dong-xe/${maDongXe}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${getToken()}`
                },
                body: JSON.stringify(data)
            });
            
            if (!response.ok) {
                throw new Error('Cập nhật dòng xe thất bại');
            }
            
            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['dongXe'] });
        }
    });
};
```

### React Hook - Cập Nhật Xe

```typescript
// hooks/useXe.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';

interface CapNhatXeRequest {
    tenPhienBan: string;
    giaKhoiDiem: number;
    dongCo: string;
    congSuat: number;
    tocDoToiDa: number;
    hinhAnh?: string;
    moTa?: string;
    trangThai: 'HIEN_THI' | 'BAN_NHAP';
    maDongXe: number;
    giaToc?: number;
    tocDoDongCo?: number;
    phanKhoi?: number;
}

export const useCapNhatXe = () => {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: async ({ 
            maXe, 
            data 
        }: { 
            maXe: number; 
            data: CapNhatXeRequest 
        }) => {
            const response = await fetch(`/api/admin/xe/${maXe}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${getToken()}`
                },
                body: JSON.stringify(data)
            });
            
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Cập nhật xe thất bại');
            }
            
            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['xe'] });
            queryClient.invalidateQueries({ queryKey: ['cars'] });
        }
    });
};
```

### Form Component Example

```tsx
// components/admin/CapNhatXeForm.tsx
import { useState, useEffect } from 'react';
import { useCapNhatXe } from '@/hooks/useXe';

interface Props {
    xe: XeDetail; // Dữ liệu xe hiện tại
    onSuccess?: () => void;
}

export const CapNhatXeForm = ({ xe, onSuccess }: Props) => {
    const [formData, setFormData] = useState({
        tenPhienBan: xe.tenPhienBan,
        giaKhoiDiem: xe.giaKhoiDiem,
        dongCo: xe.dongCo,
        congSuat: xe.congSuat,
        tocDoToiDa: xe.tocDoToiDa,
        hinhAnh: xe.hinhAnh,
        moTa: xe.moTa,
        trangThai: xe.trangThai as 'HIEN_THI' | 'BAN_NHAP',
        maDongXe: xe.maDongXe,
        giaToc: xe.giaToc,
        tocDoDongCo: xe.tocDoDongCo,
        phanKhoi: xe.phanKhoi
    });
    
    const { mutate, isPending, isError, error } = useCapNhatXe();
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        mutate(
            { maXe: xe.maXe, data: formData },
            {
                onSuccess: () => {
                    alert('Cập nhật xe thành công!');
                    onSuccess?.();
                }
            }
        );
    };
    
    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label>Tên phiên bản</label>
                <input
                    type="text"
                    value={formData.tenPhienBan}
                    onChange={(e) => setFormData({ 
                        ...formData, 
                        tenPhienBan: e.target.value 
                    })}
                    required
                />
            </div>
            
            <div>
                <label>Giá khởi điểm</label>
                <input
                    type="number"
                    value={formData.giaKhoiDiem}
                    onChange={(e) => setFormData({ 
                        ...formData, 
                        giaKhoiDiem: parseInt(e.target.value) 
                    })}
                    required
                />
            </div>
            
            <div>
                <label>Trạng thái</label>
                <select
                    value={formData.trangThai}
                    onChange={(e) => setFormData({ 
                        ...formData, 
                        trangThai: e.target.value as 'HIEN_THI' | 'BAN_NHAP'
                    })}
                >
                    <option value="HIEN_THI">Hiển thị</option>
                    <option value="BAN_NHAP">Bản nháp</option>
                </select>
            </div>
            
            {/* Các field khác... */}
            
            <button 
                type="submit" 
                disabled={isPending}
                className="bg-yellow-500 text-black px-6 py-2"
            >
                {isPending ? 'Đang cập nhật...' : 'Cập Nhật'}
            </button>
            
            {isError && (
                <p className="text-red-500">{error.message}</p>
            )}
        </form>
    );
};
```

---

## ⚠️ Lưu Ý Quan Trọng

### 1. Concurrency & Race Conditions

Khi có nhiều admin cập nhật cùng lúc, cần xử lý:

#### Option A: Optimistic Locking với JPA

```java
@Entity
@Table(name = "dong_xe")
public class DongXe {
    // ... các field khác ...
    
    @Version
    @Column(name = "version")
    private Long version;
}
```

Khi có conflict, JPA sẽ throw `OptimisticLockException`.

#### Option B: Last-Write-Wins

Mặc định JPA sử dụng chiến lược này - update cuối cùng sẽ ghi đè.

### 2. Audit Trail

Nên log lại lịch sử thay đổi:

```java
@Entity
@Table(name = "xe_audit")
public class XeAudit {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Integer maXe;
    private String thayDoiBoi; // Admin username
    private LocalDateTime thayDoiLuc;
    private String fieldThayDoi;
    private String giaTriCu;
    private String giaTriMoi;
}
```

### 3. Validation Business Logic

Thêm các rule nghiệp vụ:

```java
@Transactional
public XeResponse capNhatXe(Integer maXe, CapNhatXeRequest request) {
    
    Xe xe = xeRepository.findById(maXe)
            .orElseThrow(() -> new NotFoundException("..."));
    
    // Business rule: Không cho phép thay đổi trangThai từ HIEN_THI sang BAN_NHAP
    // nếu xe đang có lịch hẹn chưa hoàn thành
    if (xe.getTrangThai() == TrangThaiXe.HIEN_THI 
        && request.trangThai() == TrangThaiXe.BAN_NHAP) {
        
        boolean coLichHenDangCho = xe.getDanhSachLichHen().stream()
                .anyMatch(lh -> lh.getTrangThai() == TrangThaiLichHen.CHO_XAC_NHAN);
        
        if (coLichHenDangCho) {
            throw new BusinessException(
                "Không thể chuyển xe sang bản nháp khi còn lịch hẹn đang chờ"
            );
        }
    }
    
    // ... tiếp tục update
}
```

### 4. Cascade Operations

Cần chú ý relationships khi update `maDongXe` của Xe:

```java
// Nếu thay đổi dòng xe, cần kiểm tra:
// - Xe có cấu hình (ChiTietCauHinh) liên quan không?
// - Phụ tùng cơ bản có tương thích với dòng xe mới không?
```

### 5. Database Indexes

Đảm bảo có index cho performance:

```sql
-- Index cho findById (đã có PRIMARY KEY)
-- Index cho tìm kiếm theo trạng thái
CREATE INDEX idx_dong_xe_trang_thai ON dong_xe(trang_thai);
CREATE INDEX idx_xe_trang_thai ON xe(trang_thai);

-- Index cho foreign key
CREATE INDEX idx_xe_ma_dong_xe ON xe(ma_dong_xe);
```

---

## 📚 Summary APIs

| Method | Endpoint | Mô tả | Request Body | Response |
|--------|----------|-------|--------------|----------|
| `PUT` | `/api/admin/dong-xe/{maDongXe}` | Full update dòng xe | `CapNhatDongXeRequest` | `DongXeResponse` |
| `PATCH` | `/api/admin/dong-xe/{maDongXe}` | Partial update dòng xe | `CapNhatDongXeRequest` (fields optional) | `DongXeResponse` |
| `PUT` | `/api/admin/xe/{maXe}` | Full update xe | `CapNhatXeRequest` | `XeResponse` |
| `PATCH` | `/api/admin/xe/{maXe}` | Partial update xe | `CapNhatXeRequest` (fields optional) | `XeResponse` |

---

## ✅ Checklist Triển Khai

### Dòng Xe
- [ ] Tạo `CapNhatDongXeRequest` DTO
- [ ] Tạo `DongXeResponse` DTO (nếu chưa có)
- [ ] Thêm method `capNhatDongXe()` vào `ModelService`
- [ ] Thêm method `capNhatDongXePartial()` (optional)
- [ ] Thêm endpoint `PUT /api/admin/dong-xe/{maDongXe}`
- [ ] Thêm endpoint `PATCH /api/admin/dong-xe/{maDongXe}` (optional)
- [ ] Test với Postman
- [ ] Viết unit test
- [ ] Test validation errors
- [ ] Test not found error

### Xe
- [ ] Tạo `CapNhatXeRequest` DTO
- [ ] Tạo `XeResponse` DTO
- [ ] Thêm method `capNhatXe()` vào `ModelService`
- [ ] Thêm method `capNhatXePartial()` (optional)
- [ ] Thêm endpoint `PUT /api/admin/xe/{maXe}`
- [ ] Thêm endpoint `PATCH /api/admin/xe/{maXe}` (optional)
- [ ] Test với Postman
- [ ] Viết unit test
- [ ] Test validation errors
- [ ] Test relationship errors (dòng xe không tồn tại)

### Advanced
- [ ] Thêm optimistic locking (optional)
- [ ] Implement audit trail (optional)
- [ ] Thêm business validation rules
- [ ] Kiểm tra database indexes
- [ ] Security testing
- [ ] Integration test
- [ ] Deploy và test trên staging

---

**Tác giả**: Kiro AI  
**Ngày tạo**: 30/11/2026  
**Version**: 1.0
