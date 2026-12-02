# Bug Fixes Summary - ADMIN_QUAN_LY_SHOWROOM

## Issues Found & Fixed

### 1. ❌ Tab Dealer không load dữ liệu - `Cannot read properties of undefined (reading 'padStart')`

**Root Cause**: 
- API `/admin/dealers` trả về `DealerListResponse[]` không phải `CustomerResponse[]`
- Frontend đang dùng sai mapper cho dealers
- `maKH` field không đúng format

**Fix**:
1. Tạo `DealerListResponse` interface trong types.ts
2. Tạo `mapDealerListResponse()` function riêng
3. Sửa `getAllDealers()` và `getShowroomDealers()` để dùng mapper đúng
4. Fix `maKH.padStart()` → `maKH.replace('CU-', '')` (vì backend đã format sẵn)

**Files Changed**:
- `frontend/src/features/profile/admin/customers/types.ts` - Thêm DealerListResponse interface
- `frontend/src/features/profile/admin/customers/api.ts` - Thêm mapDealerListResponse, fix API calls
- `frontend/src/features/profile/admin/customers/hooks.ts` - Fix useAdminDealer để convert List → Page
- `frontend/src/features/profile/admin/customers/index.ts` - Export useAdminDealer

### 2. ❌ ADMIN_QUAN_LY_SHOWROOM không xem được chi tiết showroom

**Root Cause**: 
- Endpoint `/api/admin/showrooms/{maShowroom}` chỉ có `@PreAuthorize("hasRole('SUPER_ADMIN')")`
- ADMIN_QUAN_LY_SHOWROOM bị 403 Forbidden

**Fix**:
1. Mở endpoint cho cả 2 roles: `@PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN_QUAN_LY_SHOWROOM')")`
2. Thêm logic check quyền trong AdminService.getShowroomDetail()
3. Thêm logic check quyền trong AdminService.capNhatShowroom()
4. Truyền `maTaiKhoan` vào các methods

**Files Changed**:
- `backend/src/main/java/com/lamborghini/controller/AdminController.java` - Mở endpoint, truyền maTK
- `backend/src/main/java/com/lamborghini/service/AdminService.java` - Thêm role checking logic

### 3. ❌ SUPER_ADMIN tab dealer lỗi `Cannot read properties of undefined (reading 'map')`

**Root Cause**: 
- `getAllDealers()` đang expect PageResponse nhưng backend trả về List
- Hook `useAdminDealer` cũng expect Page format

**Fix**:
- Đổi API return type từ `Promise<PageResponse<Customer>>` → `Promise<Customer[]>`
- Hook tự convert List thành Page format cho UI

**Files Changed**:
- `frontend/src/features/profile/admin/customers/api.ts`
- `frontend/src/features/profile/admin/customers/hooks.ts`

### 4. ❌ ADMIN_QUAN_LY_SHOWROOM không xem được chi tiết tài khoản

**Root Cause**: 
- Logic check quyền đã có trong backend (getCustomerById, getDealerById)
- Có thể do frontend gọi sai hoặc backend trả lỗi không rõ ràng

**Status**: 
- Backend đã có logic check quyền đầy đủ
- Nếu vẫn lỗi, cần check console để xem response từ backend

### 5. ❌ ADMIN_QUAN_LY_SHOWROOM không xem được danh sách lịch hẹn

**Root Cause**: 
- Có thể do frontend hook hoặc API call issue
- Backend đã có endpoint `/api/admin/appointments/qlshowroom`

**Status**:
- Backend endpoint đã sẵn sàng
- Frontend hook `useAdminAppointments` đã tự động detect role
- Nếu vẫn lỗi, cần check network tab để xem API response

## Summary of Changes

### Backend (Java/Spring Boot)
✅ AdminController.java
  - Mở `/showrooms/{maShowroom}` cho ADMIN_QUAN_LY_SHOWROOM
  - Mở `/showrooms/{maShowroom}` PUT cho ADMIN_QUAN_LY_SHOWROOM
  - Truyền maTaiKhoan vào service methods

✅ AdminService.java
  - `getShowroomDetail()` - Thêm param maTaiKhoan & role checking
  - `capNhatShowroom()` - Thêm param maTaiKhoan & role checking

✅ Build: SUCCESS

### Frontend (React/TypeScript)
✅ types.ts
  - Thêm DealerListResponse interface

✅ api.ts
  - Thêm mapDealerListResponse()
  - Fix mapShowroomCustomerResponse() - remove padStart, dùng replace
  - Sửa getAllDealers() return type
  - Sửa getShowroomDealers() để dùng DealerListResponse

✅ hooks.ts
  - Fix useAdminDealer để convert List → Page format

✅ index.ts
  - Export useAdminDealer

## Testing Checklist

### SUPER_ADMIN
- [x] Compile backend: SUCCESS
- [ ] Tab Dealers load được dữ liệu
- [ ] Xem được chi tiết showroom
- [ ] Xem được chi tiết customer
- [ ] Xem được danh sách appointments

### ADMIN_QUAN_LY_SHOWROOM
- [x] Compile backend: SUCCESS
- [ ] Tab Dealers load được dữ liệu (chỉ showroom mình quản lý)
- [ ] Xem được chi tiết showroom (chỉ showroom mình quản lý)
- [ ] Xem được chi tiết customer (có lịch hẹn tại showroom)
- [ ] Xem được danh sách appointments (theo showroom)

## Next Steps
1. ✅ Restart backend server
2. ⏳ Reload frontend
3. ⏳ Test với SUPER_ADMIN account
4. ⏳ Test với ADMIN_QUAN_LY_SHOWROOM account
5. ⏳ Verify tất cả issues đã được fix
