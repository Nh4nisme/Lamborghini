# UC030 - Admin: Xem danh sách tài khoản Customer

## Tổng quan
Thực hiện chức năng xem danh sách tài khoản Customer có phân trang cho Admin.

## Backend

### 1. DTO Response
**File**: `backend/src/main/java/com/lamborghini/dto/admin/customer/response/CustomerResponse.java`
- Định nghĩa response trả về thông tin customer:
  - `maKhachHang`: ID khách hàng
  - `maTaiKhoan`: ID tài khoản
  - `hoTen`: Họ tên
  - `email`: Email
  - `sdt`: Số điện thoại
  - `maQuocGia`: Mã quốc gia
  - `trangThai`: Trạng thái tài khoản (HOAT_DONG/BI_KHOA)
  - `ngayTao`: Ngày tạo tài khoản

### 2. Repository
**File**: `backend/src/main/java/com/lamborghini/repository/KhachHangRepository.java`
- Thêm method `findAllCustomersWithPagination(Pageable)`:
  - Sử dụng JPQL với `JOIN FETCH` để tránh N+1 query
  - Lọc theo vai trò CUSTOMER
  - Sắp xếp theo ngày tạo giảm dần
  - Hỗ trợ phân trang với Spring Data Page

### 3. Service
**File**: `backend/src/main/java/com/lamborghini/service/AdminService.java`
- Method `getAllCustomers(int page, int size)`:
  - Nhận tham số page (0-indexed) và size
  - Gọi repository để lấy dữ liệu
  - Map từ Entity sang DTO Response
  - Trả về Page<CustomerResponse>

### 4. Controller
**File**: `backend/src/main/java/com/lamborghini/controller/AdminController.java`
- Endpoint: `GET /api/admin/customers?page=0&size=10`
- Request params:
  - `page`: Số trang (mặc định 0)
  - `size`: Số bản ghi mỗi trang (mặc định 10)
- Response: Spring Data Page object chứa:
  - `content`: Danh sách customer
  - `totalElements`: Tổng số customer
  - `totalPages`: Tổng số trang
  - `number`: Trang hiện tại
  - ... (các metadata khác)
- Bảo mật: `@PreAuthorize("hasRole('ADMIN')")`

## Frontend

### 1. Types
**File**: `frontend/src/features/profile/admin/customers/types.ts`
- `CustomerResponse`: Interface cho response từ backend
- `PageResponse<T>`: Generic type cho phân trang Spring Data
- `Customer`: Interface cho UI (đã map từ backend response)

### 2. API
**File**: `frontend/src/features/profile/admin/customers/api.ts`
- Function `getAllCustomers(page, size)`:
  - Gọi `/api/admin/customers` với params phân trang
  - Sử dụng `adminHttp` để tự động thêm Bearer token
  - Map response từ backend sang UI model
  - Trả về PageResponse<Customer>
- Function `deleteCustomer(maKH)`:
  - Gọi `DELETE /api/admin/customers/{maKH}`

### 3. Hooks
**File**: `frontend/src/features/profile/admin/customers/hooks.ts`
- `useAdminCustomers(page, size)`: 
  - React Query hook để fetch danh sách customer
  - Cache với queryKey: `['admin', 'customers', page, size]`
  - Tự động refetch khi page/size thay đổi
- `useDeleteAdminCustomer()`:
  - Mutation hook để xóa customer
  - Auto invalidate queries sau khi xóa thành công

### 4. Components

#### AdminCustomersTable
**File**: `frontend/src/features/profile/admin/customers/components/AdminCustomersTable.tsx`
- Cập nhật grid layout: `grid-cols-[2fr_1.5fr_1fr_1fr_1fr]`
- Columns: Khách hàng | Email | SĐT | Quốc gia | Thao tác
- Hiển thị loading skeleton khi đang tải
- Hiển thị "Không tìm thấy" khi empty

#### AdminCustomersTableRow
**File**: `frontend/src/features/profile/admin/customers/components/AdminCustomersTableRow.tsx`
- Hiển thị thông tin customer:
  - Tên và mã customer
  - Trạng thái (Đang hoạt động/Bị khóa) với màu phù hợp
  - Email, SĐT, Quốc gia
- Nút "Chi tiết" và "Xóa"

### 5. Page
**File**: `frontend/src/pages/profile/admin/customers/AdminCustomersPage.tsx`
- Quản lý state: query search, tab, page
- Fetch data với pagination từ server:
  - Page bắt đầu từ 0 (Spring convention)
  - Convert sang 1-indexed cho UI
- Client-side filtering khi search:
  - Nếu có query search: filter local và pagination client-side
  - Nếu không search: dùng server pagination
- Xử lý trạng thái:
  - Loading: Spinner
  - Error: Error message với màu đỏ
  - Success: Hiển thị table và footer pagination
- Delete confirmation với thông báo rõ ràng

### 6. Data
**File**: `frontend/src/features/profile/admin/customers/data.ts`
- Xóa INITIAL_CUSTOMERS (mock data)
- Giữ PAGE_SIZE = 10
- Giữ TAB_LABELS

## Quy trình hoạt động

1. User truy cập `/my-space/admin/customers`
2. Frontend gọi `GET /api/admin/customers?page=0&size=10`
3. Backend:
   - Kiểm tra quyền ADMIN
   - Query database với pagination
   - Trả về Page<CustomerResponse>
4. Frontend:
   - Nhận data và hiển thị table
   - Render pagination footer
5. User click trang khác:
   - Frontend gọi lại API với page mới
   - React Query tự động cache và update

## Tính năng

✅ Phân trang server-side (Spring Data Pageable)  
✅ Hiển thị thông tin đầy đủ: tên, email, SĐT, quốc gia, trạng thái  
✅ Client-side search/filter trong trang hiện tại  
✅ Loading state với spinner  
✅ Error state với message rõ ràng  
✅ Empty state  
✅ Xóa customer với confirmation  
✅ Auto refresh sau khi xóa  
✅ Bảo mật với JWT token và role check  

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
✅ Build thành công (1.05s)

## Notes

- Backend pagination bắt đầu từ 0, UI hiển thị từ 1 (đã convert)
- Search/filter hiện tại là client-side, có thể nâng cấp lên server-side sau
- Delete chỉ cho phép nếu customer chưa có lịch hẹn (backend đã validate)
- Sử dụng adminHttp để tự động thêm Bearer token
- React Query auto cache và invalidate khi cần

## API Endpoint

```
GET /api/admin/customers?page=0&size=10
Authorization: Bearer {token}

Response:
{
  "content": [
    {
      "maKhachHang": 1,
      "maTaiKhoan": 10,
      "hoTen": "Nguyễn Văn A",
      "email": "nguyenvana@email.com",
      "sdt": "0901234567",
      "maQuocGia": "VN",
      "trangThai": "HOAT_DONG",
      "ngayTao": "2024-01-15T10:30:00"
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
