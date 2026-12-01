# UC035, UC036, UC037 - Admin: Quản lý Yêu cầu & Lịch hẹn

## Tổng quan
Thực hiện đầy đủ 3 use cases:
- **UC035**: Xem danh sách toàn bộ yêu cầu/lịch hẹn (có phân trang)
- **UC036**: Xem chi tiết yêu cầu
- **UC037**: Điều chuyển yêu cầu sang Dealer khác

## Backend

### 1. DTO Responses
**AdminAppointmentListResponse.java** (UC035):
- 12 fields: mã yêu cầu, loại, trạng thái, thông tin khách hàng, xe, showroom, dealer

**AdminAppointmentDetailResponse.java** (UC036):
- 17 fields: thông tin đầy đủ + dealer hiện tại + lịch sử điều chuyển

**DieuChuyenRequest.java** (UC037):
- `maNvMoi`: Mã dealer mới
- `lyDo`: Lý do điều chuyển

### 2. Repository
**LichHenRepository.java**:
- `findAllAppointmentsForAdmin(Pageable)`: Query với JOIN FETCH, sắp xếp theo ngayTao DESC
- `findByIdWithDetails(id)`: Lấy chi tiết với eager loading

### 3. Service
**AdminAppointmentService.java**:
- `getAllAppointments(page, size)`: Lấy danh sách có phân trang
- `getChiTietYeuCau(id)`: Lấy chi tiết + lịch sử điều chuyển
- `dieuChuyen(id, request, maTK)`: Điều chuyển với validation đầy đủ

### 4. Controller
**AdminController.java**:
```java
// UC035: Danh sách
GET /api/admin/appointments?page=0&size=10

// UC036: Chi tiết
GET /api/admin/appointments/{id}

// UC037: Điều chuyển
PUT /api/admin/appointments/{id}/transfer
Body: { "maNvMoi": 2, "lyDo": "..." }
```

**Lưu ý**: Endpoint `/appointments` phải đặt **trước** `/appointments/{id}` để tránh conflict!

## Frontend

### Cấu trúc Module
```
features/profile/admin/appointments/
├── types.ts          # UC035 + UC036 + UC037 types
├── api.ts            # 3 API functions
├── hooks.ts          # 3 React Query hooks
├── data.ts           # Constants
├── index.ts          # Exports
└── components/       # 7 components cho UC035
```

### 1. Types (types.ts)
- `AppointmentResponse`: Response UC035
- `AppointmentDetailResponse`: Response UC036
- `TransferRequest`: Request UC037
- `DealerResponse`, `TransferHistoryItem`: Sub-types
- `Appointment`: UI model
- `PageResponse<T>`: Generic pagination

### 2. API (api.ts)
```typescript
getAllAppointments(page, size)      // UC035
getAppointmentById(id)              // UC036
transferAppointment(id, request)    // UC037
```

### 3. Hooks (hooks.ts)
```typescript
useAdminAppointments(page, size)    // UC035
useAdminAppointmentById(id)         // UC036
useTransferAppointment()            // UC037
```

### 4. Pages

#### AdminAppointmentsPage (UC035)
- Danh sách với phân trang server-side
- 3 tabs filter: Tất cả, Chưa phân công, Chờ xác nhận
- Search client-side
- Filter showroom client-side
- Click row → navigate to detail page

#### AdminAppointmentDetailPage (UC036 + UC037)
- **Header**: Nút back, tiêu đề với mã yêu cầu
- **AppointmentInfo**: Hiển thị 15+ fields thông tin
- **TransferHistory**: Lịch sử điều chuyển (nếu có)
- **TransferPanel**: Form điều chuyển (UC037)
  - Input: Mã dealer mới
  - Textarea: Lý do (max 500 chars)
  - Button: Submit
  - Validation: Chỉ cho phép nếu trạng thái CHO_XAC_NHAN hoặc DA_XAC_NHAN

### 5. Components (UC035)
1. **AdminAppointmentsHeader**: Tiêu đề trang
2. **AdminAppointmentsToolbar**: Search + Filter showroom
3. **AdminAppointmentsTabs**: 3 tabs với counts
4. **AdminAppointmentsTable**: Table 5 columns
5. **AdminAppointmentsTableRow**: Row với styling
6. **AdminAppointmentsTableFooter**: Pagination controls
7. **AppointmentStatusBadge**: Badge với icon

### 6. Routes
```typescript
/my-space/admin/appointments           → AdminAppointmentsPage (UC035)
/my-space/admin/appointments/:id       → AdminAppointmentDetailPage (UC036 + UC037)
/my-space/admin/appointments/lookup    → AdminAppointmentLookupPage (placeholder)
```

## Quy trình hoạt động

### UC035 - Danh sách
1. User truy cập `/my-space/admin/appointments`
2. Frontend gọi `GET /api/admin/appointments?page=0&size=10`
3. Backend query với pagination, trả về Page<AdminAppointmentListResponse>
4. Frontend map sang UI model, áp dụng filters, render table
5. User click row → navigate sang detail page

### UC036 - Chi tiết
1. User click vào yêu cầu từ danh sách
2. Navigate sang `/my-space/admin/appointments/{id}`
3. Frontend gọi `GET /api/admin/appointments/{id}`
4. Backend query với eager loading (dealer + lịch sử)
5. Frontend hiển thị 3 panels: Info, History, Transfer

### UC037 - Điều chuyển
1. Admin nhập mã dealer mới và lý do
2. Frontend validate (required, max 500 chars)
3. Gọi `PUT /api/admin/appointments/{id}/transfer`
4. Backend validate:
   - Dealer mới tồn tại
   - Cùng showroom
   - Khác dealer cũ
   - Trạng thái cho phép
5. Backend ghi lịch sử + thông báo dealer mới
6. Frontend invalidate queries, hiển thị success

## Validation & Business Rules

### Backend
- Chỉ điều chuyển khi trạng thái CHO_XAC_NHAN hoặc DA_XAC_NHAN
- Dealer mới phải cùng showroom với yêu cầu
- Dealer mới khác dealer cũ
- Lý do điều chuyển: required, max 500 chars
- Ghi lịch sử với admin thực hiện
- Tạo thông báo cho dealer mới

### Frontend
- Form validation trước khi submit
- Disable button khi pending hoặc invalid
- Show character count (x/500)
- Alert thành công/thất bại
- Auto invalidate queries sau success

## Tính năng đầy đủ

✅ **UC035**: Danh sách có phân trang, tabs filter, search, loading/error states  
✅ **UC036**: Chi tiết đầy đủ, hiển thị lịch sử điều chuyển  
✅ **UC037**: Form điều chuyển với validation, thông báo kết quả  
✅ Responsive design  
✅ Loading states (spinner)  
✅ Error states (message rõ ràng)  
✅ Empty states  
✅ Badge trạng thái với icon  
✅ Format date/time tiếng Việt  
✅ Back button navigation  
✅ Auto refresh sau thao tác  
✅ Bảo mật JWT + role check  

## Test

### Backend
```bash
cd backend
./mvnw test-compile
```
✅ Compile thành công

### Frontend
```bash
cd frontend
npm run build
```
✅ Build thành công (1.23s)

## Debug Notes

### Lỗi đã sửa
1. **404 Not Found**: Do endpoint `/appointments` đặt sau `/appointments/{id}` → Đã sắp xếp lại thứ tự
2. **TypeScript errors**: Do các file component cũ import types không tồn tại → Đã xóa và viết lại
3. **Build conflicts**: Do duplicate components → Đã tách thư mục rõ ràng

### Thứ tự endpoint quan trọng
```java
// ✅ ĐÚNG
@GetMapping("/appointments")           // Đặt trước
@GetMapping("/appointments/{id}")      // Đặt sau

// ❌ SAI
@GetMapping("/appointments/{id}")      // Spring match này trước
@GetMapping("/appointments")           // → 404
```

## API Examples

### UC035 - Get list
```bash
GET /api/admin/appointments?page=0&size=10
Authorization: Bearer {token}

Response: {
  "content": [ ... ],
  "totalElements": 50,
  "totalPages": 5,
  "number": 0
}
```

### UC036 - Get detail
```bash
GET /api/admin/appointments/1
Authorization: Bearer {token}

Response: {
  "maLichHen": 1,
  "maYeuCau": "LH-0001",
  "dealerHienTai": { ... },
  "lichSuDieuChuyen": [ ... ]
}
```

### UC037 - Transfer
```bash
PUT /api/admin/appointments/1/transfer
Authorization: Bearer {token}
Content-Type: application/json

{
  "maNvMoi": 2,
  "lyDo": "Dealer cũ quá bận, chuyển sang dealer có kinh nghiệm hơn"
}

Response: {
  "maLichHen": 1,
  "dealerHienTai": { "maNV": 2, ... },
  "lichSuDieuChuyen": [ ... ]
}
```

## Migration từ Builder

Component ban đầu từ `AdminRequestsPage.tsx` (builder) đã được:
1. Tách thành 7 components riêng biệt (UC035)
2. Thêm page chi tiết với 3 sub-components (UC036 + UC037)
3. Tích hợp đầy đủ với backend API
4. Thêm validation, error handling, loading states
5. Giữ nguyên design & UX từ builder

## Screenshots Flow

1. **Danh sách** → Table với tabs, search, pagination
2. **Click row** → Navigate sang chi tiết
3. **Chi tiết** → 3 panels (Info, History, Transfer)
4. **Điều chuyển** → Form input + submit
5. **Success** → Alert + refresh + navigate back
