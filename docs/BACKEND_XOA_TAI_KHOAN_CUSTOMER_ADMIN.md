# Hướng Dẫn Triển Khai: Xóa Tài Khoản Customer (Admin)

## 📋 Tổng Quan

Chức năng cho phép Admin xóa tài khoản Customer **chỉ khi customer chưa từng gửi yêu cầu báo giá/đặt chỗ nào**.

**Endpoint**: `DELETE /api/admin/customers/{id}`

---

## 🏗️ Phân Tích Database Schema

### Entity Relationships

```
TaiKhoan (1) ←→ (1) KhachHang
    ↓
    └─→ (1..N) CauHinh (Cấu hình đã lưu)

KhachHang (1) ←→ (N) LichHen (Lịch hẹn/Yêu cầu)
```

### Entities Liên Quan

#### 1. TaiKhoan
```java
@Entity
@Table(name = "tai_khoan")
public class TaiKhoan {
    @Id
    @Column(name = "ma_tk")
    private Integer maTaiKhoan;
    
    private String hoTen;
    private String email;
    private String matKhau;
    private String sdt;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "vai_tro")
    private VaiTro vaiTro;  // CUSTOMER, DEALER, ADMIN
    
    @OneToOne(mappedBy = "taiKhoan")
    private KhachHang khachHang;
    
    @OneToMany(mappedBy = "taiKhoan")
    private List<CauHinh> danhSachCauHinh;  // Cấu hình đã lưu
}
```

#### 2. KhachHang
```java
@Entity
@Table(name = "khach_hang")
public class KhachHang {
    @Id
    @Column(name = "ma_kh")
    private Integer maKhachHang;
    
    @OneToOne
    @JoinColumn(name = "ma_tk")
    private TaiKhoan taiKhoan;
    
    @Column(name = "ma_quoc_gia")
    private String maQuocGia;
    
    // Relationships (không có trong code nhưng cần kiểm tra)
    // @OneToMany(mappedBy = "khachHang")
    // private List<LichHen> danhSachLichHen;
}
```

#### 3. LichHen (Yêu cầu báo giá/đặt chỗ)
```java
@Entity
@Table(name = "lich_hen")
public class LichHen {
    @Id
    @Column(name = "ma_lich_hen")
    private Integer maLichHen;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "loai_lich_hen")
    private LoaiLichHen loaiLichHen;  // BAO_GIA, DAT_CHO, LAI_THU, etc.
    
    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai")
    private TrangThaiLichHen trangThaiLichHen;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ma_kh")
    private KhachHang khachHang;  // ← Liên kết đến KhachHang
    
    private LocalDateTime ngayTao;
    // ... other fields
}
```

#### 4. CauHinh (Cấu hình đã lưu)
```java
@Entity
@Table(name = "cau_hinh")
public class CauHinh {
    @Id
    @Column(name = "ma_cau_hinh")
    private Integer maCauHinh;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ma_tk")
    private TaiKhoan taiKhoan;  // ← Liên kết đến TaiKhoan
    
    private String tenCauHinh;
    private Long tongGia;
    // ... other fields
}
```

---

## 🎯 Business Rules

### Rule 1: Kiểm Tra Lịch Hẹn
Customer **KHÔNG THỂ XÓA** nếu:
- Có bất kỳ `LichHen` nào trong database
- Dù trạng thái là gì (CHO_XAC_NHAN, DA_XAC_NHAN, DA_HOAN_THANH, DA_HUY)

### Rule 2: Cascade Delete
Nếu được phép xóa, cần xóa theo thứ tự:
1. ✅ Xóa các `CauHinh` liên quan (nếu có)
2. ✅ Xóa `KhachHang`
3. ✅ Xóa `TaiKhoan`

### Rule 3: Validation
- Customer phải tồn tại
- TaiKhoan phải có `vai_tro = CUSTOMER`
- Không được xóa DEALER hoặc ADMIN

---

## 💻 Implementation

### Bước 1: Tạo Exception

**File**: `backend/src/main/java/com/lamborghini/exception/CannotDeleteException.java`

```java
package com.lamborghini.exception;

/**
 * Exception khi không thể xóa do ràng buộc nghiệp vụ
 */
public class CannotDeleteException extends RuntimeException {
    public CannotDeleteException(String message) {
        super(message);
    }
}
```

---

### Bước 2: Thêm Repository Method

**File**: `backend/src/main/java/com/lamborghini/repository/LichHenRepository.java`

```java
package com.lamborghini.repository;

import com.lamborghini.entity.LichHen;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LichHenRepository extends JpaRepository<LichHen, Integer> {
    
    /**
     * Kiểm tra xem customer có lịch hẹn nào không
     * 
     * @param maKhachHang ID khách hàng
     * @return true nếu có ít nhất 1 lịch hẹn
     */
    boolean existsByKhachHang_MaKhachHang(Integer maKhachHang);
    
    /**
     * Đếm số lượng lịch hẹn của customer
     * 
     * @param maKhachHang ID khách hàng
     * @return Số lượng lịch hẹn
     */
    long countByKhachHang_MaKhachHang(Integer maKhachHang);
}
```

**File**: `backend/src/main/java/com/lamborghini/repository/KhachHangRepository.java`

```java
package com.lamborghini.repository;

import com.lamborghini.entity.KhachHang;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface KhachHangRepository extends JpaRepository<KhachHang, Integer> {
    
    /**
     * Tìm khách hàng theo mã tài khoản
     */
    Optional<KhachHang> findByTaiKhoan_MaTaiKhoan(Integer maTaiKhoan);
}
```

**File**: `backend/src/main/java/com/lamborghini/repository/CauHinhRepository.java`

```java
package com.lamborghini.repository;

import com.lamborghini.entity.CauHinh;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CauHinhRepository extends JpaRepository<CauHinh, Integer> {
    
    /**
     * Xóa tất cả cấu hình của tài khoản
     */
    void deleteByTaiKhoan_MaTaiKhoan(Integer maTaiKhoan);
    
    /**
     * Đếm số cấu hình của tài khoản
     */
    long countByTaiKhoan_MaTaiKhoan(Integer maTaiKhoan);
}
```

---

### Bước 3: Tạo Service

**File**: `backend/src/main/java/com/lamborghini/service/AdminCustomerService.java`

```java
package com.lamborghini.service;

import com.lamborghini.entity.KhachHang;
import com.lamborghini.entity.TaiKhoan;
import com.lamborghini.enums.VaiTro;
import com.lamborghini.exception.CannotDeleteException;
import com.lamborghini.exception.NotFoundException;
import com.lamborghini.repository.CauHinhRepository;
import com.lamborghini.repository.KhachHangRepository;
import com.lamborghini.repository.LichHenRepository;
import com.lamborghini.repository.TaiKhoanRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdminCustomerService {

    private final TaiKhoanRepository taiKhoanRepository;
    private final KhachHangRepository khachHangRepository;
    private final LichHenRepository lichHenRepository;
    private final CauHinhRepository cauHinhRepository;

    /**
     * Xóa tài khoản customer
     * Chỉ xóa nếu customer chưa từng gửi yêu cầu báo giá/đặt chỗ
     * 
     * @param customerId ID của tài khoản customer (ma_tk)
     * @throws NotFoundException nếu không tìm thấy customer
     * @throws CannotDeleteException nếu customer có lịch hẹn
     */
    @Transactional
    public void deleteCustomer(Integer customerId) {
        log.info("Admin yêu cầu xóa customer với ID: {}", customerId);
        
        // 1. Kiểm tra tài khoản tồn tại
        TaiKhoan taiKhoan = taiKhoanRepository.findById(customerId)
                .orElseThrow(() -> new NotFoundException(
                    "Không tìm thấy tài khoản với ID: " + customerId
                ));
        
        // 2. Validate vai trò phải là CUSTOMER
        if (taiKhoan.getVaiTro() != VaiTro.CUSTOMER) {
            throw new CannotDeleteException(
                "Chỉ được phép xóa tài khoản CUSTOMER. Tài khoản này là: " + taiKhoan.getVaiTro()
            );
        }
        
        // 3. Lấy thông tin KhachHang
        KhachHang khachHang = khachHangRepository.findByTaiKhoan_MaTaiKhoan(customerId)
                .orElseThrow(() -> new NotFoundException(
                    "Không tìm thấy thông tin khách hàng cho tài khoản ID: " + customerId
                ));
        
        // 4. Kiểm tra có lịch hẹn không
        boolean hasAppointments = lichHenRepository.existsByKhachHang_MaKhachHang(
            khachHang.getMaKhachHang()
        );
        
        if (hasAppointments) {
            long appointmentCount = lichHenRepository.countByKhachHang_MaKhachHang(
                khachHang.getMaKhachHang()
            );
            
            log.warn("Không thể xóa customer {} - có {} lịch hẹn", customerId, appointmentCount);
            
            throw new CannotDeleteException(
                String.format(
                    "Không thể xóa tài khoản này vì customer đã có %d yêu cầu báo giá/đặt chỗ trong hệ thống",
                    appointmentCount
                )
            );
        }
        
        // 5. Kiểm tra số lượng cấu hình (optional - for logging)
        long configCount = cauHinhRepository.countByTaiKhoan_MaTaiKhoan(customerId);
        if (configCount > 0) {
            log.info("Customer {} có {} cấu hình đã lưu - sẽ xóa cùng", customerId, configCount);
        }
        
        // 6. Thực hiện xóa theo cascade
        try {
            // 6.1. Xóa các cấu hình đã lưu
            if (configCount > 0) {
                cauHinhRepository.deleteByTaiKhoan_MaTaiKhoan(customerId);
                log.info("Đã xóa {} cấu hình của customer {}", configCount, customerId);
            }
            
            // 6.2. Xóa KhachHang
            khachHangRepository.delete(khachHang);
            log.info("Đã xóa KhachHang với ID: {}", khachHang.getMaKhachHang());
            
            // 6.3. Xóa TaiKhoan
            taiKhoanRepository.delete(taiKhoan);
            log.info("Đã xóa TaiKhoan với ID: {}", customerId);
            
            log.info("Xóa customer {} thành công", customerId);
            
        } catch (Exception e) {
            log.error("Lỗi khi xóa customer {}: {}", customerId, e.getMessage(), e);
            throw new RuntimeException("Lỗi khi xóa tài khoản: " + e.getMessage(), e);
        }
    }
}
```

**Giải thích Logic**:
1. **Validate tồn tại**: Kiểm tra TaiKhoan có tồn tại
2. **Validate vai trò**: Chỉ cho xóa CUSTOMER
3. **Lấy KhachHang**: Tìm thông tin KhachHang liên quan
4. **Kiểm tra LichHen**: Dùng `existsByKhachHang_MaKhachHang()`
5. **Throw Exception**: Nếu có lịch hẹn → CannotDeleteException
6. **Cascade Delete**: Xóa CauHinh → KhachHang → TaiKhoan

---

### Bước 4: Tạo Controller

**File**: `backend/src/main/java/com/lamborghini/controller/AdminController.java`

```java
package com.lamborghini.controller;

import com.lamborghini.service.AdminCustomerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminCustomerService adminCustomerService;

    /**
     * Xóa tài khoản customer
     * Chỉ xóa nếu customer chưa từng gửi yêu cầu báo giá/đặt chỗ
     * 
     * DELETE /api/admin/customers/{id}
     * 
     * @param id ID của tài khoản customer (ma_tk)
     * @return ResponseEntity với message
     */
    @DeleteMapping("/customers/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deleteCustomer(@PathVariable Integer id) {
        adminCustomerService.deleteCustomer(id);
        
        return ResponseEntity.ok(Map.of(
            "message", "Xóa tài khoản customer thành công",
            "customerId", id.toString()
        ));
    }
}
```

---

### Bước 5: Cập Nhật Exception Handler

**File**: `backend/src/main/java/com/lamborghini/exception/GlobalExceptionHandler.java`

```java
package com.lamborghini.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    /**
     * Xử lý NotFoundException
     */
    @ExceptionHandler(NotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleNotFoundException(NotFoundException ex) {
        Map<String, Object> body = new HashMap<>();
        body.put("message", ex.getMessage());
        body.put("timestamp", LocalDateTime.now());
        body.put("status", HttpStatus.NOT_FOUND.value());
        
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(body);
    }
    
    /**
     * Xử lý CannotDeleteException
     */
    @ExceptionHandler(CannotDeleteException.class)
    public ResponseEntity<Map<String, Object>> handleCannotDeleteException(CannotDeleteException ex) {
        Map<String, Object> body = new HashMap<>();
        body.put("message", ex.getMessage());
        body.put("timestamp", LocalDateTime.now());
        body.put("status", HttpStatus.CONFLICT.value());
        body.put("error", "Cannot Delete");
        
        return ResponseEntity.status(HttpStatus.CONFLICT).body(body);
    }
    
    /**
     * Xử lý các exception chung
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGenericException(Exception ex) {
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

## 🧪 Testing

### Test Case 1: Xóa Customer Thành Công

**Precondition**: 
- Customer tồn tại
- Customer chưa có lịch hẹn nào

**Request**:
```http
DELETE /api/admin/customers/10
Authorization: Bearer <admin_token>
```

**Expected Response** (200 OK):
```json
{
    "message": "Xóa tài khoản customer thành công",
    "customerId": "10"
}
```

**Database Changes**:
- Record trong `cau_hinh` (nếu có) bị xóa
- Record trong `khach_hang` bị xóa
- Record trong `tai_khoan` bị xóa

---

### Test Case 2: Customer Có Lịch Hẹn

**Precondition**: 
- Customer tồn tại
- Customer có ít nhất 1 lịch hẹn

**Request**:
```http
DELETE /api/admin/customers/10
Authorization: Bearer <admin_token>
```

**Expected Response** (409 Conflict):
```json
{
    "message": "Không thể xóa tài khoản này vì customer đã có 3 yêu cầu báo giá/đặt chỗ trong hệ thống",
    "timestamp": "2026-11-30T10:30:00",
    "status": 409,
    "error": "Cannot Delete"
}
```

**Database Changes**: KHÔNG CÓ (transaction rollback)

---

### Test Case 3: Customer Không Tồn Tại

**Request**:
```http
DELETE /api/admin/customers/999
Authorization: Bearer <admin_token>
```

**Expected Response** (404 Not Found):
```json
{
    "message": "Không tìm thấy tài khoản với ID: 999",
    "timestamp": "2026-11-30T10:30:00",
    "status": 404
}
```

---

### Test Case 4: Xóa Tài Khoản DEALER

**Precondition**: ID 10 là tài khoản DEALER

**Request**:
```http
DELETE /api/admin/customers/10
Authorization: Bearer <admin_token>
```

**Expected Response** (409 Conflict):
```json
{
    "message": "Chỉ được phép xóa tài khoản CUSTOMER. Tài khoản này là: DEALER",
    "timestamp": "2026-11-30T10:30:00",
    "status": 409,
    "error": "Cannot Delete"
}
```

---

### Test Case 5: Không Có Quyền Admin

**Request**:
```http
DELETE /api/admin/customers/10
Authorization: Bearer <customer_token>
```

**Expected Response** (403 Forbidden):
```json
{
    "message": "Access Denied",
    "timestamp": "2026-11-30T10:30:00",
    "status": 403
}
```

---

## 📊 Database Queries

### Query 1: Kiểm Tra Lịch Hẹn
```sql
SELECT EXISTS(
    SELECT 1 
    FROM lich_hen 
    WHERE ma_kh = ?
) AS has_appointments;
```

### Query 2: Đếm Lịch Hẹn
```sql
SELECT COUNT(*) 
FROM lich_hen 
WHERE ma_kh = ?;
```

### Query 3: Xóa Cascade
```sql
-- 1. Xóa cấu hình
DELETE FROM cau_hinh WHERE ma_tk = ?;

-- 2. Xóa khách hàng
DELETE FROM khach_hang WHERE ma_kh = ?;

-- 3. Xóa tài khoản
DELETE FROM tai_khoan WHERE ma_tk = ?;
```

---

## 🔐 Security

### Authorization
```java
@PreAuthorize("hasRole('ADMIN')")
```

**Requirements**:
- User phải authenticated
- Role phải là ADMIN
- Token hợp lệ

### Audit Log (Optional)

Thêm vào Service:
```java
@Transactional
public void deleteCustomer(Integer customerId) {
    // ... existing code ...
    
    // Log audit trail
    auditLogService.log(
        AuditAction.DELETE_CUSTOMER,
        getCurrentAdmin(),
        customerId,
        "Deleted customer: " + taiKhoan.getEmail()
    );
}
```

---

## ⚠️ Edge Cases

### Case 1: Customer Có Lịch Hẹn Đã Hủy
**Decision**: KHÔNG CHO XÓA
**Lý do**: Vẫn là lịch sử quan trọng, cần lưu trữ

### Case 2: Customer Có Nhiều Cấu Hình
**Decision**: CHO XÓA, cascade delete các cấu hình
**Lý do**: Cấu hình là dữ liệu phụ thuộc customer

### Case 3: Xóa Customer Đang Online
**Decision**: CHO XÓA
**Lý do**: Session sẽ invalid khi token check

### Case 4: Foreign Key Constraint
**Solution**: Xóa theo đúng thứ tự (CauHinh → KhachHang → TaiKhoan)

---

## 📝 Unit Test

**File**: `backend/src/test/java/com/lamborghini/service/AdminCustomerServiceTest.java`

```java
package com.lamborghini.service;

import com.lamborghini.entity.KhachHang;
import com.lamborghini.entity.TaiKhoan;
import com.lamborghini.enums.VaiTro;
import com.lamborghini.exception.CannotDeleteException;
import com.lamborghini.exception.NotFoundException;
import com.lamborghini.repository.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminCustomerServiceTest {

    @Mock
    private TaiKhoanRepository taiKhoanRepository;
    
    @Mock
    private KhachHangRepository khachHangRepository;
    
    @Mock
    private LichHenRepository lichHenRepository;
    
    @Mock
    private CauHinhRepository cauHinhRepository;

    @InjectMocks
    private AdminCustomerService adminCustomerService;

    @Test
    void deleteCustomer_Success_WhenNoAppointments() {
        // Given
        Integer customerId = 10;
        
        TaiKhoan taiKhoan = new TaiKhoan();
        taiKhoan.setMaTaiKhoan(customerId);
        taiKhoan.setVaiTro(VaiTro.CUSTOMER);
        
        KhachHang khachHang = new KhachHang();
        khachHang.setMaKhachHang(5);
        khachHang.setTaiKhoan(taiKhoan);
        
        when(taiKhoanRepository.findById(customerId)).thenReturn(Optional.of(taiKhoan));
        when(khachHangRepository.findByTaiKhoan_MaTaiKhoan(customerId)).thenReturn(Optional.of(khachHang));
        when(lichHenRepository.existsByKhachHang_MaKhachHang(5)).thenReturn(false);
        when(cauHinhRepository.countByTaiKhoan_MaTaiKhoan(customerId)).thenReturn(0L);

        // When
        adminCustomerService.deleteCustomer(customerId);

        // Then
        verify(khachHangRepository, times(1)).delete(khachHang);
        verify(taiKhoanRepository, times(1)).delete(taiKhoan);
    }

    @Test
    void deleteCustomer_ThrowsCannotDeleteException_WhenHasAppointments() {
        // Given
        Integer customerId = 10;
        
        TaiKhoan taiKhoan = new TaiKhoan();
        taiKhoan.setMaTaiKhoan(customerId);
        taiKhoan.setVaiTro(VaiTro.CUSTOMER);
        
        KhachHang khachHang = new KhachHang();
        khachHang.setMaKhachHang(5);
        
        when(taiKhoanRepository.findById(customerId)).thenReturn(Optional.of(taiKhoan));
        when(khachHangRepository.findByTaiKhoan_MaTaiKhoan(customerId)).thenReturn(Optional.of(khachHang));
        when(lichHenRepository.existsByKhachHang_MaKhachHang(5)).thenReturn(true);
        when(lichHenRepository.countByKhachHang_MaKhachHang(5)).thenReturn(3L);

        // When & Then
        assertThatThrownBy(() -> adminCustomerService.deleteCustomer(customerId))
                .isInstanceOf(CannotDeleteException.class)
                .hasMessageContaining("đã có 3 yêu cầu báo giá/đặt chỗ");
        
        verify(khachHangRepository, never()).delete(any());
        verify(taiKhoanRepository, never()).delete(any());
    }

    @Test
    void deleteCustomer_ThrowsNotFoundException_WhenCustomerNotFound() {
        // Given
        Integer customerId = 999;
        when(taiKhoanRepository.findById(customerId)).thenReturn(Optional.empty());

        // When & Then
        assertThatThrownBy(() -> adminCustomerService.deleteCustomer(customerId))
                .isInstanceOf(NotFoundException.class)
                .hasMessageContaining("Không tìm thấy tài khoản");
    }

    @Test
    void deleteCustomer_ThrowsCannotDeleteException_WhenNotCustomerRole() {
        // Given
        Integer dealerId = 10;
        
        TaiKhoan dealer = new TaiKhoan();
        dealer.setMaTaiKhoan(dealerId);
        dealer.setVaiTro(VaiTro.DEALER);
        
        when(taiKhoanRepository.findById(dealerId)).thenReturn(Optional.of(dealer));

        // When & Then
        assertThatThrownBy(() -> adminCustomerService.deleteCustomer(dealerId))
                .isInstanceOf(CannotDeleteException.class)
                .hasMessageContaining("Chỉ được phép xóa tài khoản CUSTOMER");
    }
}
```

---

## ✅ Checklist Triển Khai

### Backend Implementation
- [ ] Tạo `CannotDeleteException`
- [ ] Thêm method vào `LichHenRepository`
- [ ] Thêm method vào `KhachHangRepository`
- [ ] Thêm method vào `CauHinhRepository`
- [ ] Tạo `AdminCustomerService`
- [ ] Thêm endpoint vào `AdminController`
- [ ] Cập nhật `GlobalExceptionHandler`

### Testing
- [ ] Test xóa thành công (không có lịch hẹn)
- [ ] Test không cho xóa (có lịch hẹn)
- [ ] Test customer không tồn tại
- [ ] Test xóa tài khoản DEALER/ADMIN
- [ ] Test không có quyền admin
- [ ] Viết unit test

### Documentation
- [ ] API documentation (Swagger/OpenAPI)
- [ ] Update README
- [ ] Log audit trail (optional)

---

## 📚 Summary

**Endpoint**: `DELETE /api/admin/customers/{id}`

**Business Rule**: Chỉ xóa customer **chưa từng** gửi yêu cầu báo giá/đặt chỗ

**Flow**:
1. Validate TaiKhoan tồn tại
2. Validate vai trò = CUSTOMER
3. Kiểm tra có LichHen không
4. Nếu có LichHen → Throw CannotDeleteException (409)
5. Nếu không → Cascade delete: CauHinh → KhachHang → TaiKhoan

**HTTP Status**:
- 200: Xóa thành công
- 404: Customer không tồn tại
- 409: Có lịch hẹn, không thể xóa
- 403: Không có quyền admin

---

**Tác giả**: Kiro AI  
**Ngày tạo**: 30/11/2026  
**Version**: 1.0
