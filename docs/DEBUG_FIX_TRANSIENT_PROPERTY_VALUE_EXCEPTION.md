# 🐛 Debug & Fix: TransientPropertyValueException - CauHinh & ChiTietCauHinh

## ❌ Lỗi

```
org.hibernate.TransientPropertyValueException: 
Persistent instance of 'ChiTietCauHinh' references an unsaved transient instance of 'CauHinh' 
(persist the transient instance before flushing) 
[ChiTietCauHinh.cauHinh -> CauHinh]
```

**Nguyên nhân**: `ChiTietCauHinh` được save nhưng `CauHinh` chưa được persist đầy đủ vào database.

---

## 🔍 Phân Tích

### Entity Relationship

```java
// CauHinh.java
@Entity
@Table(name = "cau_hinh")
public class CauHinh {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ma_cau_hinh")
    private Integer maCauHinh;
    
    @OneToOne(mappedBy = "cauHinh", fetch = FetchType.LAZY)
    @JsonIgnore
    private ChiTietCauHinh chiTietCauHinh;
    
    // ... other fields
}

// ChiTietCauHinh.java
@Entity
@Table(name = "chi_tiet_cau_hinh")
public class ChiTietCauHinh {
    @Id
    @Column(name = "ma_cau_hinh")
    private Integer maCauHinh;
    
    @OneToOne(fetch = FetchType.LAZY)
    @MapsId  // ← Chia sẻ cùng ID với CauHinh
    @JoinColumn(name = "ma_cau_hinh")
    private CauHinh cauHinh;
    
    // ... other fields
}
```

**Relationship**: OneToOne với `@MapsId` → `ChiTietCauHinh` dùng ID của `CauHinh`

---

## 🐛 Code Có Vấn Đề

### ConfiguratorService.java (lines 66-87)

```java
@Transactional
public LuuCauHinhResponse luuBanCauHinhXe(LuuCauHinhRequest req, Integer maTK) {
    // ... validation code ...
    
    // 1. Tạo CauHinh
    CauHinh cauHinh = new CauHinh();
    cauHinh.setTenCauHinh(req.tenCauHinh());
    cauHinh.setTongGia(req.tongGia());
    cauHinh.setMaChiaSe(maChiaSe);
    cauHinh.setTaiKhoan(taiKhoan);
    cauHinh.setMoTaNgan(moTaNgan);
    
    // 2. Save CauHinh
    cauHinhRepository.save(cauHinh);  // ← Line 76
    
    // 3. Tạo ChiTietCauHinh
    ChiTietCauHinh chiTietCauHinh = new ChiTietCauHinh();
    chiTietCauHinh.setCauHinh(cauHinh);  // ← Vấn đề: cauHinh có thể chưa có ID
    chiTietCauHinh.setGiaTaiThoiDiemChon(req.tongGia());
    chiTietCauHinh.setXe(xe);
    chiTietCauHinh.setMaTuyChon(jsonMaTuyChon);
    
    // 4. Save ChiTietCauHinh
    chiTietCauHinhRepository.save(chiTietCauHinh);  // ← Line 87: LỖI Ở ĐÂY!
    
    return new LuuCauHinhResponse("Bạn đã lưu cấu hình thành công", maChiaSe);
}
```

**Vấn đề**:
1. `cauHinhRepository.save(cauHinh)` ở line 76
2. Hibernate chưa flush (chưa INSERT vào DB)
3. `cauHinh.getMaCauHinh()` vẫn là `null`
4. `chiTietCauHinh.setCauHinh(cauHinh)` → reference tới entity chưa có ID
5. `chiTietCauHinhRepository.save(chiTietCauHinh)` → Hibernate throw exception

---

## ✅ Solution 1: Manual Flush (Recommended)

```java
@Transactional
public LuuCauHinhResponse luuBanCauHinhXe(LuuCauHinhRequest req, Integer maTK) {
    Xe xe = xeRepository.findByMaXe(req.maXe());
    
    if(cauHinhRepository.existsByTaiKhoan_MaTaiKhoanAndTenCauHinh(maTK, req.tenCauHinh())) {
        throw new FieldValidationExcrption("tenCauHinh", "Đã tồn tại tên cấu hình này trong tài khoản của bạn");
    }
    
    TaiKhoan taiKhoan = taiKhoanRepository.findByMaTaiKhoan(maTK);
    String maChiaSe = taoMaChiaSeKhongTrung();
    
    // 1. Tạo và save CauHinh
    CauHinh cauHinh = new CauHinh();
    cauHinh.setTenCauHinh(req.tenCauHinh());
    cauHinh.setTongGia(req.tongGia());
    cauHinh.setMaChiaSe(maChiaSe);
    cauHinh.setTaiKhoan(taiKhoan);
    cauHinh.setMoTaNgan("Đã lưu cấu hình " + xe.getTenPhienBan());
    
    CauHinh savedCauHinh = cauHinhRepository.save(cauHinh);
    cauHinhRepository.flush();  // ✅ THÊM DÒNG NÀY - Force INSERT ngay
    
    // Lúc này savedCauHinh.getMaCauHinh() đã có giá trị
    
    // 2. Tạo ChiTietCauHinh với CauHinh đã có ID
    ChiTietCauHinh chiTietCauHinh = new ChiTietCauHinh();
    chiTietCauHinh.setCauHinh(savedCauHinh);
    chiTietCauHinh.setGiaTaiThoiDiemChon(req.tongGia());
    chiTietCauHinh.setXe(xe);
    
    String jsonMaTuyChon = objectMapper.writeValueAsString(req.danhSachMaTuyChon());
    chiTietCauHinh.setMaTuyChon(jsonMaTuyChon);
    
    chiTietCauHinhRepository.save(chiTietCauHinh);
    
    if(taiKhoan != null) {
        eventPublisher.publishEvent(new LuuCauHinhEvent(taiKhoan.getEmail(), taiKhoan.getHoTen(), maChiaSe));
    }
    
    return new LuuCauHinhResponse("Bạn đã lưu cấu hình thành công", maChiaSe);
}
```

**Key Change**: 
```java
CauHinh savedCauHinh = cauHinhRepository.save(cauHinh);
cauHinhRepository.flush();  // ← FORCE INSERT NGAY
```

---

## ✅ Solution 2: Cascade Persist (Alternative)

Thêm cascade vào `CauHinh`:

```java
@Entity
@Table(name = "cau_hinh")
public class CauHinh {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ma_cau_hinh")
    private Integer maCauHinh;
    
    @OneToOne(mappedBy = "cauHinh", 
              fetch = FetchType.LAZY,
              cascade = CascadeType.ALL,  // ✅ THÊM CASCADE
              orphanRemoval = true)
    @JsonIgnore
    private ChiTietCauHinh chiTietCauHinh;
    
    // ... other fields
}
```

**Sau đó trong Service**:

```java
@Transactional
public LuuCauHinhResponse luuBanCauHinhXe(LuuCauHinhRequest req, Integer maTK) {
    // ... existing code ...
    
    // 1. Tạo CauHinh
    CauHinh cauHinh = new CauHinh();
    cauHinh.setTenCauHinh(req.tenCauHinh());
    // ... set other fields ...
    
    // 2. Tạo ChiTietCauHinh
    ChiTietCauHinh chiTietCauHinh = new ChiTietCauHinh();
    chiTietCauHinh.setCauHinh(cauHinh);
    chiTietCauHinh.setXe(xe);
    chiTietCauHinh.setMaTuyChon(jsonMaTuyChon);
    chiTietCauHinh.setGiaTaiThoiDiemChon(req.tongGia());
    
    // 3. Set bidirectional relationship
    cauHinh.setChiTietCauHinh(chiTietCauHinh);
    
    // 4. Chỉ save CauHinh, ChiTietCauHinh sẽ cascade
    cauHinhRepository.save(cauHinh);  // ✅ Cascade sẽ tự save ChiTietCauHinh
    
    // ... rest of code ...
}
```

---

## ✅ Solution 3: Save & Refresh (Simple)

```java
@Transactional
public LuuCauHinhResponse luuBanCauHinhXe(LuuCauHinhRequest req, Integer maTK) {
    // ... existing code ...
    
    // 1. Save CauHinh
    CauHinh savedCauHinh = cauHinhRepository.save(cauHinh);
    
    // 2. Refresh để lấy ID từ DB
    cauHinhRepository.refresh(savedCauHinh);  // ✅ Hoặc dùng flush()
    
    // 3. Tạo ChiTietCauHinh với CauHinh đã có ID
    ChiTietCauHinh chiTietCauHinh = new ChiTietCauHinh();
    chiTietCauHinh.setCauHinh(savedCauHinh);
    // ... rest of code ...
}
```

---

## 🎯 Recommended Fix (Solution 1)

**File**: `backend/src/main/java/com/lamborghini/service/ConfiguratorService.java`

### Changes:

```java
// Line 76: Save và flush ngay
CauHinh savedCauHinh = cauHinhRepository.save(cauHinh);
cauHinhRepository.flush();  // ← THÊM DÒNG NÀY

// Line 79: Dùng savedCauHinh thay vì cauHinh
ChiTietCauHinh chiTietCauHinh = new ChiTietCauHinh();
chiTietCauHinh.setCauHinh(savedCauHinh);  // ← ĐỔI TỪ cauHinh SANG savedCauHinh
```

### Full Method:

```java
@Transactional
public LuuCauHinhResponse luuBanCauHinhXe(LuuCauHinhRequest req, Integer maTK) {
    
    Xe xe = xeRepository.findByMaXe(req.maXe());
    
    if(cauHinhRepository.existsByTaiKhoan_MaTaiKhoanAndTenCauHinh(maTK, req.tenCauHinh())) {
        throw new FieldValidationExcrption("tenCauHinh",  "Đã tồn tại tên cấu hình này trong tài khoản của bạn");
    }
    
    TaiKhoan taiKhoan = taiKhoanRepository.findByMaTaiKhoan(maTK);
    String maChiaSe = taoMaChiaSeKhongTrung();
    
    CauHinh cauHinh = new CauHinh();
    cauHinh.setTenCauHinh(req.tenCauHinh());
    cauHinh.setTongGia(req.tongGia());
    cauHinh.setMaChiaSe(maChiaSe);
    cauHinh.setTaiKhoan(taiKhoan);
    String moTaNgan = "Đã lưu cấu hình " + xe.getTenPhienBan();
    cauHinh.setMoTaNgan(moTaNgan);
    
    // ✅ FIX: Save và flush để có ID ngay
    CauHinh savedCauHinh = cauHinhRepository.save(cauHinh);
    cauHinhRepository.flush();
    
    // ✅ FIX: Dùng savedCauHinh đã có ID
    ChiTietCauHinh chiTietCauHinh = new ChiTietCauHinh();
    chiTietCauHinh.setCauHinh(savedCauHinh);
    chiTietCauHinh.setGiaTaiThoiDiemChon(req.tongGia());
    chiTietCauHinh.setXe(xe);
    
    String jsonMaTuyChon = objectMapper.writeValueAsString(req.danhSachMaTuyChon());
    chiTietCauHinh.setMaTuyChon(jsonMaTuyChon);
    
    chiTietCauHinhRepository.save(chiTietCauHinh);
    
    if(taiKhoan != null) {
        eventPublisher.publishEvent(new LuuCauHinhEvent(taiKhoan.getEmail(), taiKhoan.getHoTen(), maChiaSe));
    }
    
    return new LuuCauHinhResponse("Bạn đã lưu cấu hình thành công", maChiaSe);
}
```

---

## 🧪 Testing

### Before Fix
```
POST /api/configurator/save
→ 500 Internal Server Error
→ TransientPropertyValueException
```

### After Fix
```
POST /api/configurator/save
→ 200 OK
{
  "message": "Bạn đã lưu cấu hình thành công",
  "maChiaSe": "ABC123"
}
```

### Database Check
```sql
-- Kiểm tra CauHinh được tạo
SELECT * FROM cau_hinh ORDER BY ma_cau_hinh DESC LIMIT 1;

-- Kiểm tra ChiTietCauHinh được tạo với cùng ID
SELECT * FROM chi_tiet_cau_hinh 
WHERE ma_cau_hinh = (SELECT MAX(ma_cau_hinh) FROM cau_hinh);
```

---

## 📝 Why This Happens?

### Hibernate Flush Behavior

```java
// When you call save()
cauHinhRepository.save(cauHinh);
// Hibernate adds entity to persistence context
// But does NOT immediately INSERT to database
// INSERT happens at flush time (usually at transaction commit)

// When you try to save child entity
chiTietCauHinhRepository.save(chiTietCauHinh);
// Hibernate tries to INSERT chi_tiet_cau_hinh
// But ma_cau_hinh is still NULL (because parent not flushed yet)
// → Foreign key constraint violation
// → TransientPropertyValueException
```

### @MapsId Makes It Worse

```java
@OneToOne
@MapsId  // ← ChiTietCauHinh MUST have CauHinh's ID
private CauHinh cauHinh;
```

`@MapsId` means: "Use the ID from related entity as my ID"
→ If `CauHinh` không có ID → `ChiTietCauHinh` cũng không có ID → LỖI

---

## 🔧 Additional Debugging

### Add Logging

```java
@Transactional
public LuuCauHinhResponse luuBanCauHinhXe(LuuCauHinhRequest req, Integer maTK) {
    // ... existing code ...
    
    CauHinh savedCauHinh = cauHinhRepository.save(cauHinh);
    log.info("CauHinh saved, ID before flush: {}", savedCauHinh.getMaCauHinh());
    
    cauHinhRepository.flush();
    log.info("CauHinh ID after flush: {}", savedCauHinh.getMaCauHinh());
    
    ChiTietCauHinh chiTietCauHinh = new ChiTietCauHinh();
    chiTietCauHinh.setCauHinh(savedCauHinh);
    log.info("ChiTietCauHinh created with CauHinh ID: {}", savedCauHinh.getMaCauHinh());
    
    // ... rest of code ...
}
```

### Expected Output
```
CauHinh saved, ID before flush: null
CauHinh ID after flush: 123
ChiTietCauHinh created with CauHinh ID: 123
```

---

## ✅ Summary

**Problem**: `ChiTietCauHinh` references unsaved `CauHinh`

**Root Cause**: Hibernate chưa flush parent entity trước khi save child

**Solution**: Add `flush()` sau khi save `CauHinh`

**Changes**: 2 lines
1. Line 76: `CauHinh savedCauHinh = cauHinhRepository.save(cauHinh);`
2. Line 77 (new): `cauHinhRepository.flush();`
3. Line 79: Đổi `cauHinh` thành `savedCauHinh`

**Impact**: None (chỉ fix bug, không thay đổi logic)

---

**Tác giả**: Kiro AI  
**Ngày**: 30/11/2026  
**Time**: 15:10 UTC
