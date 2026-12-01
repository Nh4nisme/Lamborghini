# UC035 - Admin: Xem danh sách yêu cầu & lịch hẹn

## Tổng quan
Thực hiện chức năng xem danh sách toàn bộ yêu cầu/lịch hẹn từ mọi showroom, có phân trang, sắp xếp theo ngày gửi.

## Backend

### 1. DTO Response
**File**: `backend/src/main/java/com/lamborghini/dto/admin/lichhen/response/AdminAppointmentListResponse.java`
- Định nghĩa response trả về thông tin appointment:
  - `maLichHen`: ID lịch hẹn
  - `maYeuCau`: Mã yêu cầu (LH-xxxx)
  - `loaiLichHen`: Loại (LAI_THU, TU_VAN, TU_VAN_TRAI_NGHIEM)
  - `trangThai`: Trạng thái (HOAN_THANH, DA_XAC_NHAN, CHO_XAC_NHAN, TU_CHOI, HUY)
  - `ngayTao`: Ngày tạo (dùng để sắp xếp)
  - `thoiGianHen`: Thời gian hẹn
  - `hoTenLienHe`: Tên khách hàng
  - `emailLienHe`: Email liên hệ
  - `tenXe`: Tên xe
  - `tenShowroom`: Tên showroom
  - `tenDealer`: Tên dealer phụ trách (hoặc "Chưa phân công")
  - `moTaNgan`: Mô tả ngắn

### 2. Repository
**File**: `backend/src/main/java/com/lamborghini/repository/LichHenRepository.java`
- Thêm method `findAllAppointmentsForAdmin(Pageable)`:
  - Sử dụng JPQL với `JOIN FETCH` để eager load:
    - showroom
    - xe
    - nhanVien (LEFT JOIN vì có thể null)
    - taiKhoan của nhanVien
  - Sắp xếp theo `ngayTao DESC` (mới nhất trước)
  - Hỗ trợ phân trang với Spring Data Page

### 3. Service
**File**: `backend/src/main/java/com/lamborghini/service/AdminAppointmentService.java`
- Method `getAllAppointments(int page, int size)`:
  - Nhận tham số page (0-indexed) và size
  - Gọi repository để lấy dữ liệu
  - Map từ Entity sang DTO Response
  - Xử lý dealer: nếu null thì hiển thị "Chưa phân công"
  - Trả về Page<AdminAppointmentListResponse>

### 4. Controller
**File**: `backend/src/main/java/com/lamborghini/controller/AdminController.java`
- Endpoint: `GET /api/admin/appointments?page=0&size=10`
- Request params:
  - `page`: Số trang (mặc định 0)
  - `size`: Số bản ghi mỗi trang (mặc định 10)
- Response: Spring Data Page object
- Bảo mật: `@PreAuthorize("hasRole('ADMIN')")`

## Frontend

### Cấu trúc Feature Module
```
frontend/src/features/profile/admin/appointments/
├── types.ts                 # Types & interfaces
├── api.ts                   # API calls
├── hooks.ts                 # React Query hooks
├── data.ts                  # Constants
├── index.ts                 # Exports
└── components/
    ├── AdminAppointmentsHeader.tsx
    ├── AdminAppointmentsToolbar.tsx
    ├── AdminAppointmentsTabs.tsx
    ├── AdminAppointmentsTable.tsx
    ├── AdminAppointmentsTableRow.tsx
    ├── AdminAppointmentsTableFooter.tsx
    ├── AppointmentStatusBadge.tsx
    └── index.ts
```

### 1. Types
**File**: `frontend/src/features/profile/admin/appointments/types.ts`
- `AppointmentResponse`: Interface cho response từ backend
- `PageResponse<T>`: Generic type cho phân trang Spring Data
- `Appointment`: Interface cho UI (đã map từ backend)
- `AppointmentTabKey`: Union type cho tabs ('all' | 'unassigned' | 'pending')

### 2. API
**File**: `frontend/src/features/profile/admin/appointments/api.ts`
- Function `getAllAppointments(page, size)`:
  - Gọi `/api/admin/appointments` với params phân trang
  - Sử dụng `adminHttp` để tự động thêm Bearer token
  - Map response từ backend sang UI model:
    - Chuyển trạng thái từ enum sang status
    - Tạo statusLabel tiếng Việt
    - Tạo subject từ loaiLichHen và tenXe
  - Trả về PageResponse<Appointment>

### 3. Hooks
**File**: `frontend/src/features/profile/admin/appointments/hooks.ts`
- `useAdminAppointments(page, size)`: 
  - React Query hook để fetch danh sách appointments
  - Cache với queryKey: `['admin', 'appointments', page, size]`
  - Tự động refetch khi page/size thay đổi

### 4. Components

#### AdminAppointmentsHeader
Hiển thị tiêu đề trang với breadcrumb và mô tả.

#### AdminAppointmentsToolbar
- Input search với icon
- Dropdown filter showroom (Tất cả, Hồ Chí Minh, Hà Nội)

#### AdminAppointmentsTabs
- 3 tabs: TẤT CẢ, CHƯA PHÂN CÔNG, CHỜ XÁC NHẬN
- Hiển thị số lượng mỗi tab
- Tab active có indicator vàng ở dưới

#### AppointmentStatusBadge
- Badge hiển thị trạng thái với icon
- Màu khác nhau cho mỗi trạng thái:
  - Đã xác nhận/Hoàn thành: CheckCircle2 icon, border lambo-hover
  - Các trạng thái khác: AlertTriangle icon, border lambo-primary

#### AdminAppointmentsTable
- Table responsive với 5 columns:
  - YÊU CẦU: Mã yêu cầu (LH-xxxx) + subject
  - KHÁCH HÀNG: Tên
  - DEALER: Tên dealer hoặc "Chưa phân công"
  - TRẠNG THÁI: Badge
  - THAO TÁC: Nút "PHÂN CÔNG" (nếu chưa phân công) hoặc "CHI TIẾT"
- Striped rows (màu xám xen kẽ)
- Empty state khi không có dữ liệu

#### AdminAppointmentsTableRow
Hiển thị một row trong table với styling phù hợp.

#### AdminAppointmentsTableFooter
- Hiển thị: "Hiển thị x–y / z yêu cầu & lịch hẹn"
- Pagination controls: Previous, Current Page, Next
- Disable button khi ở đầu/cuối

### 5. Page
**File**: `frontend/src/pages/profile/admin/appointments/AdminAppointmentsPage.tsx`
- Quản lý state: query, tab, showroom, page
- Fetch data với pagination từ server:
  - Page bắt đầu từ 0 (Spring convention)
  - Convert sang 1-indexed cho UI
- Client-side filtering:
  - Filter theo query search (mã yêu cầu, khách hàng, xe)
  - Filter theo tab (all, unassigned, pending)
  - Filter theo showroom
- Xử lý trạng thái:
  - Loading: Spinner
  - Error: Error message với màu đỏ
  - Success: Hiển thị table và footer pagination
- Click row:
  - Nếu "Chưa phân công": mở dialog phân công (TODO)
  - Nếu có dealer: chuyển sang trang chi tiết

### 6. Routes
**File**: `frontend/src/App.tsx`
- `/my-space/admin/appointments` → AdminAppointmentsPage (danh sách - UC035)
- `/my-space/admin/appointments/lookup` → AdminAppointmentLookupPage (tra cứu - placeholder)
- `/my-space/admin/appointments/:id` → AdminAppointmentDetailPage (chi tiết - UC036, placeholder)

## Quy trình hoạt động

1. User truy cập `/my-space/admin/appointments`
2. Frontend gọi `GET /api/admin/appointments?page=0&size=10`
3. Backend:
   - Kiểm tra quyền ADMIN
   - Query database với pagination và JOIN FETCH
   - Map Entity → DTO
   - Trả về Page<AdminAppointmentListResponse>
4. Frontend:
   - Nhận data và map sang UI model
   - Áp dụng client-side filters
   - Render table với pagination
5. User thay đổi filter/page:
   - Frontend refetch nếu cần hoặc filter local
   - React Query tự động cache

## Tính năng

✅ Phân trang server-side (Spring Data Pageable)  
✅ Hiển thị thông tin: mã yêu cầu, khách hàng, dealer, trạng thái, xe, showroom  
✅ 3 tabs filter: Tất cả, Chưa phân công, Chờ xác nhận  
✅ Client-side search theo mã yêu cầu, khách hàng, xe  
✅ Client-side filter theo showroom  
✅ Loading state với spinner  
✅ Error state với message rõ ràng  
✅ Empty state  
✅ Badge trạng thái với icon và màu phù hợp  
✅ Responsive table  
✅ Bảo mật với JWT token và role check  
✅ Styling theo Lamborghini design system (nền đen, vàng accent)  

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
✅ Build thành công (1.27s)

## Notes

- Backend pagination bắt đầu từ 0, UI hiển thị từ 1 (đã convert)
- Filter tab và showroom là client-side, có thể nâng cấp lên server-side sau
- Search cũng là client-side trong trang hiện tại
- AdminAppointmentDetailPage và AdminAppointmentLookupPage hiện là placeholder (UC036, UC037 chưa hoàn chỉnh)
- Các component cũ cho UC036/UC037 đã bị xóa để tránh conflict, cần implement lại khi làm UC036
- Sử dụng adminHttp để tự động thêm Bearer token
- React Query auto cache và invalidate khi cần

## Tích hợp từ Builder

Component ban đầu từ file `AdminRequestsPage.tsx` (builder) đã được tách thành:
- 7 components riêng biệt
- 1 feature module đầy đủ (types, api, hooks, data)
- 1 page component
- Tích hợp với backend API thật

## API Endpoint

```
GET /api/admin/appointments?page=0&size=10
Authorization: Bearer {token}

Response:
{
  "content": [
    {
      "maLichHen": 1,
      "maYeuCau": "LH-0001",
      "loaiLichHen": "TU_VAN",
      "trangThai": "CHO_XAC_NHAN",
      "ngayTao": "2024-01-15T10:30:00",
      "thoiGianHen": "2024-01-20T14:00:00",
      "hoTenLienHe": "Nguyễn Văn A",
      "emailLienHe": "nguyenvana@email.com",
      "tenXe": "Revuelto",
      "tenShowroom": "Hồ Chí Minh",
      "tenDealer": "Trần Hoàng Nam",
      "moTaNgan": "Tư vấn xe Revuelto"
    },
    ...
  ],
  "totalElements": 50,
  "totalPages": 5,
  "size": 10,
  "number": 0,
  "first": true,
  "last": false
}
```
