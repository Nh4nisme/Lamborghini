# Tổng kết thay đổi - Role ADMIN_QUAN_LY_SHOWROOM

## Backend Changes

### 1. Repository Layer
- **LichHenRepository.java**: Thêm query `findAllAppointmentsForShowroomAdmin` để lấy appointments theo showroom của admin
- **TaiKhoanRepository.java**: Đổi return type từ `DealerResponseAll` sang `DealerListResponse` cho list methods

### 2. DTO Layer
- **DealerResponseAll.java**: Cập nhật để hỗ trợ detail view (9 fields)
- **DealerListResponse.java**: DTO mới cho list view (5 fields)

### 3. Service Layer (AdminService.java)
- Thêm `getAllAppointmentsForShowroomAdmin()` - Lấy appointments thuộc showroom mà admin quản lý
- **Refactor**: `getChiTietYeuCau(Integer maLichHen, Integer maTaiKhoan)` - Gộp logic check role vào 1 method
- **Refactor**: `getCustomerById(Integer maKH, Integer maTaiKhoan)` - Gộp logic check role vào 1 method  
- **Refactor**: `getDealerById(Integer maNV, Integer maTaiKhoan)` - Gộp logic check role vào 1 method
- Cập nhật return type cho `getAllDealerTrongHeThong()` và `getAllDealerThuocCacShowroomDuocQuanLy()`

### 4. Controller Layer (AdminController.java)
- **Appointments**:
  - `GET /api/admin/appointments/qlshowroom` - ADMIN_QUAN_LY_SHOWROOM lấy danh sách appointments
  - `GET /api/admin/appointments/{id}` - Gọi service với maTaiKhoan, service tự check role
- **Customers**:
  - `GET /api/admin/customers/{maKH}` - Gọi service với maTaiKhoan, service tự check role
- **Dealers**:
  - `GET /api/admin/dealers/{maNV}` - Gọi service với maTaiKhoan, service tự check role
  - Cập nhật return type cho list endpoints
- **Tuân thủ layered architecture**: Controller không gọi repository trực tiếp

## Frontend Changes

### 1. API Layer
- **appointments/api.ts**: Thêm `getShowroomAppointments()` cho ADMIN_QUAN_LY_SHOWROOM
- **showrooms/api.ts**: Thêm `getShowroomsByAdmin()` cho ADMIN_QUAN_LY_SHOWROOM

### 2. Hooks Layer
- **appointments/hooks.ts**: `useAdminAppointments` tự động detect role và gọi API phù hợp
- **customers/hooks.ts**: 
  - `useAdminCustomers` tự động detect role
  - `useAdminDealer` hook mới để fetch dealers
- **showrooms/hooks.ts**: `useAdminShowrooms` tự động detect role

### 3. Component Layer
- **AdminAppointmentsTable.tsx**: Thêm prop `viewOnly` để ẩn chức năng phân công
- **AdminAppointmentsTableRow.tsx**: Thêm prop `viewOnly`, hiển thị "CHI TIẾT" cho SUPER_ADMIN
- **AdminCustomersToolbar.tsx**: Đổi button "Bộ lọc" thành dropdown "Trạng thái tài khoản"
- **ShowroomToolbar.tsx**: Xóa button "THÊM SHOWROOM"

### 4. Page Layer
- **AdminAppointmentsPage.tsx**:
  - Thêm role indicator cho SUPER_ADMIN
  - SUPER_ADMIN: chỉ xem chi tiết, không phân công
  - ADMIN_QUAN_LY_SHOWROOM: có thể phân công dealer
  - Tự động fetch data theo role
  
- **AdminCustomersPage.tsx**:
  - Thêm tabs: Customer / Dealer
  - Thêm bộ lọc trạng thái tài khoản (Tất cả / Hoạt động / Bị khóa)
  - Tự động fetch data theo tab và role
  - Hiển thị role indicator
  
- **AdminShowroomPage.tsx**:
  - Xóa button "THÊM SHOWROOM"
  - Tự động fetch showrooms theo role

## Các tính năng đã implement

### SUPER_ADMIN
✅ AdminAppointmentPage: Chỉ xem chi tiết, không phân công (button đổi thành "CHI TIẾT")
✅ AdminCustomersPage: 
  - Tab Customers: Gọi `/api/admin/customers` 
  - Tab Dealers: Gọi `/api/admin/dealers`
  - Bộ lọc trạng thái tài khoản
✅ AdminCustomerDetailPage: Có thể xem và xóa customer
✅ AdminShowroomPage: Xem tất cả showrooms, không có button thêm mới

### ADMIN_QUAN_LY_SHOWROOM
✅ AdminAppointmentPage: 
  - Gọi `/api/admin/appointments/qlshowroom`
  - Có thể phân công dealer
  - Chỉ xem appointments thuộc showroom mình quản lý
✅ AdminCustomersPage:
  - Tab Customers: Gọi `/api/admin/customers/qlshowroom`
  - Tab Dealers: Gọi `/api/admin/dealers/qlshowroom`
  - Bộ lọc trạng thái tài khoản
  - Chỉ xem được customers/dealers thuộc showroom mình quản lý
✅ AdminCustomerDetailPage: Chỉ xem (có kiểm tra quyền), không được xóa
✅ AdminShowroomPage: 
  - Gọi `/api/admin/showrooms/qlshowroom`
  - Chỉ xem showrooms mình quản lý
  - Không có button thêm mới

## Architecture Best Practices
✅ **Layered Architecture**: Controller không gọi Repository trực tiếp, tất cả business logic ở Service layer
✅ **Single Responsibility**: Mỗi method chỉ làm 1 việc, role checking logic được gộp vào service method
✅ **DRY Principle**: Không duplicate code, tái sử dụng logic check role trong 1 method duy nhất

## Security
- Tất cả endpoints đều có `@PreAuthorize` kiểm tra role
- Service layer có thêm logic kiểm tra quyền truy cập theo showroom
- Frontend tự động detect role và gọi API phù hợp

## Testing Checklist
Backend:
- [ ] Test `/api/admin/appointments/qlshowroom` với ADMIN_QUAN_LY_SHOWROOM
- [ ] Test `/api/admin/customers/{maKH}` với cả 2 roles
- [ ] Test `/api/admin/dealers/{maNV}` với cả 2 roles
- [ ] Test security: ADMIN_QUAN_LY_SHOWROOM không được truy cập dữ liệu của showroom khác

Frontend:
- [ ] Test AdminAppointmentsPage với SUPER_ADMIN (button phải hiển thị "CHI TIẾT")
- [ ] Test AdminAppointmentsPage với ADMIN_QUAN_LY_SHOWROOM (có thể phân công)
- [ ] Test AdminCustomersPage tabs Customer/Dealer với cả 2 roles
- [ ] Test bộ lọc trạng thái tài khoản
- [ ] Test AdminShowroomPage không có button "THÊM SHOWROOM"
- [ ] Test role indicators hiển thị đúng

## Notes
- Backend sử dụng 2 DTO khác nhau: `DealerListResponse` cho list view và `DealerResponseAll` cho detail view
- Frontend tự động convert List response thành Page format để tương thích với pagination UI
- Bộ lọc showroom trong AdminAppointmentsPage vẫn hoạt động cho cả 2 roles
- **Refactored**: Gộp logic check role vào service layer thay vì duplicate ở controller
