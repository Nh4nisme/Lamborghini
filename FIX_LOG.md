# Fix Log - Role ADMIN_QUAN_LY_SHOWROOM Implementation

## Compilation Errors Fixed

### 1. ShowroomResponse.code() not found (Line 565)
**Error**: `cannot find symbol: method code()`
**Root Cause**: ShowroomResponse có field `maShowroom` không phải `code()`
**Fix**: 
```java
// BEFORE
.map(sr -> Integer.parseInt(sr.code().replace("SR-", "")))

// AFTER  
.map(sr -> Integer.parseInt(sr.maShowroom().replace("SR-", "")))
```

### 2. TrangThaiTaiKhoan to String conversion (Lines 607, 627)
**Error**: `incompatible types: com.lamborghini.enums.TrangThaiTaiKhoan cannot be converted to java.lang.String`
**Root Cause**: DealerResponseAll nhận String nhưng đang truyền enum
**Fix**:
```java
// BEFORE
tk.getTrangThai()

// AFTER
tk.getTrangThai().name()
```

### 3. JPQL Query Error - QuanTriVien.showroom not found
**Error**: `Could not resolve attribute 'showroom' of 'com.lamborghini.entity.QuanTriVien'`
**Root Cause**: 
- Entity `QuanTriVien` không có relationship với `Showroom`
- Relationship thực tế: `showroom.ma_qt = quan_tri_vien.ma_qt` (FK trong Showroom)
- Không thể dùng JPQL vì Showroom entity không có @ManyToOne với QuanTriVien

**Fix**: Chuyển từ JPQL sang Native Query
```java
// BEFORE (JPQL - SAI)
@Query("SELECT lh FROM LichHen lh " +
        "JOIN FETCH lh.showroom s " +
        "WHERE lh.showroom.maShowroom IN " +
        "(SELECT qtv.showroom.maShowroom FROM QuanTriVien qtv WHERE qtv.taiKhoan.maTaiKhoan = :maTaiKhoan)")

// AFTER (Native Query - ĐÚNG)
@Query(value = "SELECT lh.* FROM lich_hen lh " +
        "JOIN showroom s ON lh.ma_showroom = s.ma_showroom " +
        "JOIN quan_tri_vien qt ON s.ma_qt = qt.ma_qt " +
        "WHERE qt.ma_tk = :maTaiKhoan " +
        "ORDER BY lh.ngay_tao DESC", 
        countQuery = "SELECT COUNT(*) FROM lich_hen lh " +
        "JOIN showroom s ON lh.ma_showroom = s.ma_showroom " +
        "JOIN quan_tri_vien qt ON s.ma_qt = qt.ma_qt " +
        "WHERE qt.ma_tk = :maTaiKhoan",
        nativeQuery = true)
```

## Architecture Improvements

### Layered Architecture Refactoring
**Problem**: Controller gọi repository trực tiếp để check role
**Solution**: Di chuyển tất cả business logic vào Service layer

**Before**:
```java
// Controller
public CustomerResponseAll getCustomerById(@PathVariable Integer maKH, @AuthenticationPrincipal Jwt jwt) {
    TaiKhoan taiKhoan = taiKhoanRepository.findByMaTaiKhoan(maTK); // ❌ Controller gọi repo
    if (taiKhoan.getVaiTro().equals(VaiTro.SUPER_ADMIN)) {
        return adminService.getCustomerById(maKH);
    } else {
        return adminService.getCustomerByIdForShowroomAdmin(maKH, maTK);
    }
}
```

**After**:
```java
// Controller - Clean, chỉ routing
public CustomerResponseAll getCustomerById(@PathVariable Integer maKH, @AuthenticationPrincipal Jwt jwt) {
    return adminService.getCustomerById(maKH, Integer.valueOf(jwt.getSubject()));
}

// Service - Business logic ở đây
public CustomerResponseAll getCustomerById(Integer maKH, Integer maTaiKhoan) {
    KhachHang kh = khachHangRepository.findById(maKH)...
    TaiKhoan taiKhoan = taiKhoanRepository.findByMaTaiKhoan(maTaiKhoan);
    
    if (taiKhoan.getVaiTro().equals(VaiTro.SUPER_ADMIN)) {
        // Logic cho SUPER_ADMIN
    } else {
        // Logic cho ADMIN_QUAN_LY_SHOWROOM + check quyền
    }
}
```

## Database Schema Notes

### Relationship: Showroom -> QuanTriVien
```sql
-- Showroom table có FK đến QuanTriVien
CREATE TABLE showroom (
    ma_showroom INT PRIMARY KEY,
    ma_qt INT,  -- FK đến quan_tri_vien.ma_qt
    ...
);

-- QuanTriVien không có FK ngược lại
CREATE TABLE quan_tri_vien (
    ma_qt INT PRIMARY KEY,
    ma_tk INT,  -- FK đến tai_khoan
    ...
);
```

**Implication**: 
- Không thể dùng JPQL navigation từ QuanTriVien -> Showroom
- Phải dùng native query để JOIN qua FK

## Files Modified

### Backend
1. `LichHenRepository.java` - Sửa query thành native query
2. `AdminService.java` - Gộp logic check role, sửa enum conversion
3. `AdminController.java` - Xóa repository calls, chỉ giữ service calls
4. `DealerResponseAll.java` - Cập nhật để nhận String cho trangThai
5. `DealerListResponse.java` - DTO mới cho list view

### Frontend
- Không có thay đổi thêm, đã hoàn thành trước đó

## Testing Status
- ✅ Compilation: SUCCESS
- 🔄 Runtime: Starting backend server...
- ⏳ Integration tests: Pending

## Next Steps
1. ✅ Wait for backend to start
2. ⏳ Test with SUPER_ADMIN account
3. ⏳ Test with ADMIN_QUAN_LY_SHOWROOM account
4. ⏳ Verify permissions and data access
5. ⏳ Test all CRUD operations
