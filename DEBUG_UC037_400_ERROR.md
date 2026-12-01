# 🐛 Debug UC037: Transfer Appointment 400 Error

## ❌ Vấn đề

UC037 (Điều chuyển dealer) trả về **400 Bad Request**.

## 🔍 Có thể do

Backend có nhiều validation rules:

### 1. Request Body Validation
```java
// AdminService.java line 331-340
if (req == null || req.maNvMoi() == null) {
    throw "Vui lòng chọn Dealer nhận yêu cầu"
}
if (lyDo isEmpty) {
    throw "Lý do điều chuyển không được để trống"
}
if (lyDo > 500 chars) {
    throw "Lý do điều chuyển tối đa 500 ký tự"
}
```

### 2. Status Validation
```java
// Line 345-349
if (trangThai != CHO_XAC_NHAN && trangThai != DA_XAC_NHAN) {
    throw "Chỉ có thể điều chuyển yêu cầu đang chờ xác nhận hoặc đã xác nhận"
}
```

### 3. Dealer Validation
```java
// Line 351-352
NhanVien dealerMoi = findById(maNvMoi)
    .orElseThrow("Không tìm thấy Dealer có id là: " + maNvMoi)
```

### 4. Same Dealer Check
```java
// Line 355-357
if (dealerCu.maNV == dealerMoi.maNV) {
    throw "Yêu cầu đang do Dealer này xử lý"
}
```

### 5. Same Showroom Check ⚠️ **MOST LIKELY**
```java
// Line 360-363
if (dealerMoi.showroom != lichHen.showroom) {
    throw "Dealer mới phải thuộc cùng showroom với yêu cầu"
}
```

### 6. Already Refused Check
```java
// Line 374-377
if (yeuCau.nhanVienTuChoi == dealerMoi) {
    throw "Dealer mới phải khác Dealer đã xin điều chuyển yêu cầu này"
}
```

## 🧪 Debug Steps

### Step 1: Check Console Logs
Mở Browser DevTools → Console, khi submit form sẽ thấy:
```
UC037 Transfer Request: { id: 123, request: { maNvMoi: 456, lyDo: "..." } }
```

Verify:
- ✅ `id` is number
- ✅ `maNvMoi` is number (not string)
- ✅ `lyDo` is not empty

### Step 2: Check Network Tab
DevTools → Network → Find PUT request to `/api/admin/appointments/{id}/transfer`

**Request Headers:**
```
Content-Type: application/json
Authorization: Bearer xxx
```

**Request Payload:**
```json
{
  "maNvMoi": 123,
  "lyDo": "Cân đối lịch tư vấn..."
}
```

**Response (400):**
```json
{
  "message": "Dealer mới phải thuộc cùng showroom với yêu cầu"
}
```

### Step 3: Verify Dealer ID
1. Check database: `SELECT * FROM nhan_vien WHERE ma_nv = 123`
2. Check showroom: Dealer có cùng `ma_showroom` với appointment không?

```sql
SELECT 
    lh.ma_lich_hen,
    lh.ma_showroom as 'Appointment Showroom',
    nv.ma_nv,
    nv.ma_showroom as 'Dealer Showroom',
    (lh.ma_showroom = nv.ma_showroom) as 'Valid Transfer'
FROM lich_hen lh
CROSS JOIN nhan_vien nv
WHERE lh.ma_lich_hen = ? AND nv.ma_nv = ?
```

## 🔧 Quick Fixes

### Fix 1: Use Correct Dealer ID
Nhập mã dealer **thuộc cùng showroom** với appointment.

**Example:**
- Appointment tại Showroom HCM (ma_showroom = 1)
- Phải chọn Dealer có ma_showroom = 1

### Fix 2: Check Appointment Status
Chỉ transfer khi status = `CHO_XAC_NHAN` hoặc `DA_XAC_NHAN`.

UI đã có check này ở line 36 AdminAppointmentDetailPage:
```typescript
const canTransfer = detail && (
  detail.trangThai === 'CHO_XAC_NHAN' || 
  detail.trangThai === 'DA_XAC_NHAN'
)
```

Nếu không transfer được → Form bị ẩn, hiển thị message.

### Fix 3: Get Valid Dealer List
Tạo API mới để lấy danh sách dealers thuộc showroom của appointment:

**Backend:**
```java
@GetMapping("/appointments/{id}/available-dealers")
public List<DealerResponse> getAvailableDealers(@PathVariable Integer id) {
    LichHen lh = lichHenRepository.findById(id)...
    return nhanVienRepository.findByShowroom_MaShowroom(lh.getShowroom().getMaShowroom())
        .stream().map(this::mapToDto).toList();
}
```

**Frontend:**
Thay input number → select dropdown với danh sách dealers hợp lệ.

## 🎯 Test Scenarios

### Scenario 1: Valid Transfer ✅
```
Appointment: ID=1, Showroom=HCM (ma_showroom=1), Status=CHO_XAC_NHAN
Dealer mới: ID=5, Showroom=HCM (ma_showroom=1)
Lý do: "Cân đối lịch"
→ Expected: 200 OK
```

### Scenario 2: Different Showroom ❌
```
Appointment: Showroom=HCM (ma_showroom=1)
Dealer mới: Showroom=Hà Nội (ma_showroom=2)
→ Expected: 400 "Dealer mới phải thuộc cùng showroom"
```

### Scenario 3: Dealer Not Found ❌
```
maNvMoi: 999 (không tồn tại)
→ Expected: 400 "Không tìm thấy Dealer có id là: 999"
```

### Scenario 4: Same Dealer ❌
```
Current dealer: ID=5
New dealer: ID=5
→ Expected: 400 "Yêu cầu đang do Dealer này xử lý"
```

### Scenario 5: Invalid Status ❌
```
Status: HOAN_THANH
→ Expected: 400 "Chỉ có thể điều chuyển yêu cầu đang chờ xác nhận..."
```

## 📝 Testing Checklist

- [ ] Check console log cho request data
- [ ] Check Network tab cho response message
- [ ] Verify dealer ID tồn tại trong database
- [ ] Verify dealer thuộc đúng showroom
- [ ] Verify appointment status = CHO_XAC_NHAN or DA_XAC_NHAN
- [ ] Verify dealer mới ≠ dealer hiện tại
- [ ] Verify lý do không rỗng và ≤ 500 chars

## 🚀 Recommended Solution

### Short-term: Manual Check
Trước khi transfer, kiểm tra database:
```sql
-- Get appointment showroom
SELECT ma_lich_hen, ma_showroom, ten_showroom 
FROM lich_hen lh
JOIN showroom s ON lh.ma_showroom = s.ma_showroom
WHERE ma_lich_hen = ?;

-- Get dealers in that showroom
SELECT nv.ma_nv, tk.ho_ten, nv.ma_showroom
FROM nhan_vien nv
JOIN tai_khoan tk ON nv.ma_tk = tk.ma_tk
WHERE nv.ma_showroom = ?;
```

### Long-term: Improve UI
1. **Add dropdown**: Thay input number → select với danh sách dealers hợp lệ
2. **Add validation**: Frontend check showroom trước khi submit
3. **Show current showroom**: Hiển thị "Showroom: HCM" trong form
4. **Better error messages**: Parse backend error và hiển thị rõ ràng

## 💡 Frontend Enhancement

```typescript
// AppointmentDetail.tsx - Add dealer dropdown
interface DealerOption {
  maNV: number
  hoTen: string
  showroom: string
}

// Fetch available dealers when component mounts
const { data: dealers } = useQuery({
  queryKey: ['dealers', detail.maShowroom],
  queryFn: () => adminAppointmentsApi.getAvailableDealers(detail.maLichHen)
})

// Replace input with select
<select value={maNvMoi} onChange={(e) => setMaNvMoi(e.target.value)}>
  <option value="">Chọn dealer...</option>
  {dealers?.map(d => (
    <option key={d.maNV} value={d.maNV}>
      {d.hoTen} (ID: {d.maNV})
    </option>
  ))}
</select>
```

---

**Status**: 🔍 Debugging  
**Most Likely Issue**: Dealer không cùng showroom với appointment  
**Next Step**: Check console logs + network response để xác định chính xác
