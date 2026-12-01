# Hướng dẫn triển khai Backend: Xem danh sách tài khoản Customer

**API:** `GET /api/admin/customers`  
**Mô tả:** Lấy toàn bộ danh sách khách hàng (customer) đã đăng ký trong hệ thống, có hỗ trợ phân trang.

---

## 1. DTO Response

Tạo file `CustomerResponse.java` trong package `com.lamborghini.dto.admin.customer.response`:

```java
package com.lamborghini.dto.admin.customer.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Response DTO cho danh sách Customer
 * Trả về thông tin cơ bản của customer để hiển thị trong bảng admin
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CustomerResponse {
    
    private Integer id;              // maTaiKhoan
    private String code;             // Mã customer dạng "CU-001"
    private String name;             // hoTen từ TaiKhoan
    private String email;            // email từ TaiKhoan
    private String dealer;           // Tên dealer phụ trách (nếu có)
    private String status;           // Trạng thái: "active", "inactive"
    private String country;          // Quốc gia (maQuocGia từ KhachHang)
    private String registeredDate;   // Ngày đăng ký (ngayTao từ TaiKhoan)
    private Integer totalAppointments; // Tổng số lịch hẹn của customer
}
```

---

## 2. DTO Response có phân trang (Optional)

Nếu muốn trả về cùng metadata phân trang, tạo thêm:

```java
package com.lamborghini.dto.admin.customer.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

/**
 * Response wrapper có phân trang
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CustomerPageResponse {
    private List<CustomerResponse> customers;
    private int currentPage;
    private int totalPages;
    private long totalElements;
    private int pageSize;
}
```

---

## 3. Repository

Thêm method vào `TaiKhoanRepository.java`:

```java
package com.lamborghini.repository;

import com.lamborghini.entity.TaiKhoan;
import com.lamborghini.enums.VaiTro;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

// ... existing imports

public interface TaiKhoanRepository extends JpaRepository<TaiKhoan, Integer> {
    
    // ... existing methods
    
    /**
     * Lấy tất cả tài khoản có vai trò CUSTOMER với phân trang
     */
    Page<TaiKhoan> findAllByVaiTro(VaiTro vaiTro, Pageable pageable);
    
    /**
     * Đếm tổng số customer trong hệ thống
     */
    @Query("SELECT COUNT(t) FROM TaiKhoan t WHERE t.vaiTro = 'CUSTOMER'")
    long countCustomers();
}
```

Thêm method vào `LichHenRepository.java` (nếu chưa có):

```java
package com.lamborghini.repository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

// ... existing code

public interface LichHenRepository extends JpaRepository<LichHen, Integer> {
    
    // ... existing methods
    
    /**
     * Đếm số lịch hẹn của một khách hàng
     */
    long countByKhachHang_MaKhachHang(Integer maKhachHang);
    
    /**
     * Kiểm tra khách hàng có lịch hẹn hay không
     */
    boolean existsByKhachHang_MaKhachHang(Integer maKhachHang);
}
```

---

## 4. Service

Thêm method vào `AdminService.java`:

```java
package com.lamborghini.service;

import com.lamborghini.dto.admin.customer.response.CustomerResponse;
import com.lamborghini.dto.admin.customer.response.CustomerPageResponse;
import com.lamborghini.entity.KhachHang;
import com.lamborghini.entity.TaiKhoan;
import com.lamborghini.enums.TrangThaiTaiKhoan;
import com.lamborghini.enums.VaiTro;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {
    
    private final TaiKhoanRepository taiKhoanRepository;
    private final KhachHangRepository khachHangRepository;
    private final LichHenRepository lichHenRepository;
    
    // ... existing fields and methods
    
    /**
     * UC-ADMIN-001: Lấy danh sách tất cả customer với phân trang
     * 
     * @param page Số trang (bắt đầu từ 0)
     * @param size Số lượng items mỗi trang
     * @return CustomerPageResponse chứa danh sách customer và metadata phân trang
     */
    public CustomerPageResponse getAllCustomers(int page, int size) {
        // Tạo pageable object, sắp xếp theo ngày tạo mới nhất
        Pageable pageable = PageRequest.of(page, size, Sort.by("ngayTao").descending());
        
        // Lấy tài khoản CUSTOMER từ database
        Page<TaiKhoan> taiKhoanPage = taiKhoanRepository.findAllByVaiTro(VaiTro.CUSTOMER, pageable);
        
        // Chuyển đổi sang CustomerResponse
        List<CustomerResponse> customers = taiKhoanPage.getContent().stream()
                .map(this::convertToCustomerResponse)
                .collect(Collectors.toList());
        
        // Trả về kèm metadata phân trang
        return new CustomerPageResponse(
                customers,
                taiKhoanPage.getNumber(),
                taiKhoanPage.getTotalPages(),
                taiKhoanPage.getTotalElements(),
                taiKhoanPage.getSize()
        );
    }
    
    /**
     * Phiên bản không phân trang (trả về tất cả)
     * Dùng khi cần export hoặc không cần phân trang
     */
    public List<CustomerResponse> getAllCustomersWithoutPaging() {
        List<TaiKhoan> taiKhoans = taiKhoanRepository.findAllByVaiTro(VaiTro.CUSTOMER);
        
        return taiKhoans.stream()
                .map(this::convertToCustomerResponse)
                .collect(Collectors.toList());
    }
    
    /**
     * Helper method: Chuyển đổi TaiKhoan entity sang CustomerResponse DTO
     */
    private CustomerResponse convertToCustomerResponse(TaiKhoan taiKhoan) {
        CustomerResponse response = new CustomerResponse();
        
        // Thông tin cơ bản từ TaiKhoan
        response.setId(taiKhoan.getMaTaiKhoan());
        response.setCode(String.format("CU-%03d", taiKhoan.getMaTaiKhoan()));
        response.setName(taiKhoan.getHoTen());
        response.setEmail(taiKhoan.getEmail());
        
        // Trạng thái
        response.setStatus(taiKhoan.getTrangThai() == TrangThaiTaiKhoan.HOAT_DONG 
                ? "active" : "inactive");
        
        // Ngày đăng ký
        if (taiKhoan.getNgayTao() != null) {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
            response.setRegisteredDate(taiKhoan.getNgayTao().format(formatter));
        }
        
        // Thông tin từ KhachHang
        KhachHang khachHang = khachHangRepository.findByTaiKhoan_MaTaiKhoan(taiKhoan.getMaTaiKhoan());
        if (khachHang != null) {
            response.setCountry(khachHang.getMaQuocGia());
            
            // Đếm số lịch hẹn của customer
            long soLichHen = lichHenRepository.countByKhachHang_MaKhachHang(khachHang.getMaKhachHang());
            response.setTotalAppointments((int) soLichHen);
            
            // Lấy tên dealer phụ trách (nếu có logic liên kết)
            // TODO: Cần xác định logic lấy dealer phụ trách từ LichHen hoặc bảng khác
            // Hiện tại để null hoặc "Chưa phân công"
            response.setDealer("Chưa phân công");
        } else {
            response.setCountry("VN"); // Default
            response.setTotalAppointments(0);
            response.setDealer("Chưa phân công");
        }
        
        return response;
    }
}
```

---

## 5. Controller

Thêm endpoint vào `AdminController.java`:

```java
package com.lamborghini.controller;

import com.lamborghini.dto.admin.customer.response.CustomerResponse;
import com.lamborghini.dto.admin.customer.response.CustomerPageResponse;
import com.lamborghini.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {
    
    private final AdminService adminService;
    
    // ... existing endpoints
    
    /**
     * UC-ADMIN-001: Lấy danh sách tất cả customer (có phân trang)
     * GET /api/admin/customers?page=0&size=10
     * 
     * @param page Số trang (mặc định 0)
     * @param size Số items mỗi trang (mặc định 10)
     * @return CustomerPageResponse với danh sách customer và metadata phân trang
     */
    @GetMapping("/customers")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CustomerPageResponse> getAllCustomers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        CustomerPageResponse response = adminService.getAllCustomers(page, size);
        return ResponseEntity.ok(response);
    }
    
    /**
     * Alternative: Không phân trang (trả về tất cả)
     * GET /api/admin/customers/all
     */
    @GetMapping("/customers/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<CustomerResponse>> getAllCustomersWithoutPaging() {
        List<CustomerResponse> customers = adminService.getAllCustomersWithoutPaging();
        return ResponseEntity.ok(customers);
    }
}
```

---

## 6. Cấu trúc thư mục cần tạo

```
backend/src/main/java/com/lamborghini/
├── dto/
│   └── admin/
│       └── customer/
│           └── response/
│               ├── CustomerResponse.java          ← TẠO MỚI
│               └── CustomerPageResponse.java      ← TẠO MỚI
├── repository/
│   ├── TaiKhoanRepository.java                   ← BỔ SUNG METHOD
│   └── LichHenRepository.java                    ← BỔ SUNG METHOD (nếu chưa có)
├── service/
│   └── AdminService.java                         ← BỔ SUNG METHOD
└── controller/
    └── AdminController.java                      ← BỔ SUNG ENDPOINT
```

---

## 7. Test API

### Request mẫu:

```bash
# Lấy trang đầu tiên, 10 items
GET http://localhost:8080/api/admin/customers?page=0&size=10
Authorization: Bearer <admin_token>

# Lấy tất cả không phân trang
GET http://localhost:8080/api/admin/customers/all
Authorization: Bearer <admin_token>
```

### Response mẫu (có phân trang):

```json
{
  "customers": [
    {
      "id": 5,
      "code": "CU-005",
      "name": "Nguyễn Văn A",
      "email": "nguyenvana@email.com",
      "dealer": "Trần Hoàng Nam",
      "status": "active",
      "country": "VN",
      "registeredDate": "01/12/2026",
      "totalAppointments": 3
    },
    {
      "id": 4,
      "code": "CU-004",
      "name": "Trần Thị B",
      "email": "tranthib@email.com",
      "dealer": "Nguyễn Hải Long",
      "status": "active",
      "country": "VN",
      "registeredDate": "30/11/2026",
      "totalAppointments": 1
    }
  ],
  "currentPage": 0,
  "totalPages": 3,
  "totalElements": 25,
  "pageSize": 10
}
```

---

## 8. Security & Validation

- Endpoint yêu cầu role `ADMIN` (đã có `@PreAuthorize("hasRole('ADMIN')")`)
- Token JWT được validate qua `SecurityConfig`
- Tham số `page` và `size` có giá trị mặc định an toàn
- Nên thêm validation cho `size` không quá lớn (max 100):

```java
@GetMapping("/customers")
@PreAuthorize("hasRole('ADMIN')")
public ResponseEntity<CustomerPageResponse> getAllCustomers(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") @Max(100) int size) {
    // ...
}
```

---

## 9. Tối ưu hóa (Optional)

### 9.1. Sử dụng DTO Projection thay vì load toàn bộ entity:

```java
// Trong TaiKhoanRepository.java
@Query("SELECT new com.lamborghini.dto.admin.customer.response.CustomerResponse(" +
       "t.maTaiKhoan, " +
       "CONCAT('CU-', LPAD(CAST(t.maTaiKhoan AS string), 3, '0')), " +
       "t.hoTen, " +
       "t.email, " +
       "'Chưa phân công', " +
       "CASE WHEN t.trangThai = 'HOAT_DONG' THEN 'active' ELSE 'inactive' END, " +
       "k.maQuocGia, " +
       "DATE_FORMAT(t.ngayTao, '%d/%m/%Y'), " +
       "(SELECT COUNT(l) FROM LichHen l WHERE l.khachHang.maKhachHang = k.maKhachHang)" +
       ") " +
       "FROM TaiKhoan t " +
       "LEFT JOIN t.khachHang k " +
       "WHERE t.vaiTro = 'CUSTOMER'")
Page<CustomerResponse> findAllCustomersWithDetails(Pageable pageable);
```

### 9.2. Caching với Spring Cache:

```java
@Cacheable(value = "customers", key = "#page + '-' + #size")
public CustomerPageResponse getAllCustomers(int page, int size) {
    // ...
}
```

---

## 10. Testing

Tạo test trong `src/test/java/com/lamborghini/service/AdminServiceTest.java`:

```java
@SpringBootTest
class AdminServiceTest {
    
    @Autowired
    private AdminService adminService;
    
    @Test
    void testGetAllCustomers_ShouldReturnPaginatedList() {
        CustomerPageResponse response = adminService.getAllCustomers(0, 10);
        
        assertNotNull(response);
        assertNotNull(response.getCustomers());
        assertTrue(response.getTotalElements() >= 0);
        assertEquals(0, response.getCurrentPage());
    }
}
```

---

## 11. Checklist triển khai

- [ ] Tạo `CustomerResponse.java` trong `dto/admin/customer/response/`
- [ ] Tạo `CustomerPageResponse.java` (nếu dùng phân trang)
- [ ] Thêm method `findAllByVaiTro(VaiTro, Pageable)` vào `TaiKhoanRepository`
- [ ] Thêm method `getAllCustomers()` vào `AdminService`
- [ ] Thêm helper method `convertToCustomerResponse()` vào `AdminService`
- [ ] Thêm endpoint `GET /api/admin/customers` vào `AdminController`
- [ ] Test API với Postman/Thunder Client
- [ ] Kiểm tra authorization (chỉ ADMIN mới truy cập được)
- [ ] Verify response format khớp với frontend expectation
- [ ] (Optional) Thêm unit test cho service layer

---

## 12. Notes quan trọng

1. **Dealer phụ trách**: Hiện tại logic chưa rõ cách lấy dealer phụ trách customer. Có thể:
   - Lấy dealer gần nhất từ LichHen của customer
   - Thêm field `maNhanVienPhuTrach` vào bảng `khach_hang`
   - Để mặc định "Chưa phân công"

2. **Performance**: Nếu có hàng nghìn customer, nên:
   - Sử dụng DTO Projection thay vì load full entity
   - Implement caching
   - Thêm index cho các cột hay query (vai_tro, ngay_tao)

3. **Frontend integration**: Response format đã khớp với `Customer` interface trong frontend:
   ```typescript
   interface Customer {
       id: string
       code: string
       name: string
       email: string
       dealer: string
       status?: 'active' | 'inactive'
   }
   ```

4. **Consistency**: Đặt tên theo quy ước dự án (tiếng Việt không dấu: `getAllCustomers`, `convertToCustomerResponse`)

---

## 13. Mở rộng tương lai

- Thêm search/filter: `GET /api/admin/customers/search?keyword=nguyen`
- Thêm sort: `GET /api/admin/customers?sort=ngayTao,desc`
- Thêm filter theo status: `GET /api/admin/customers?status=active`
- Export CSV/Excel: `GET /api/admin/customers/export`
- Lấy thống kê: `GET /api/admin/customers/stats`
