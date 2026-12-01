# Admin Customers Feature

Feature quản lý tài khoản Customer dành cho Admin.

## Cấu trúc

```
customers/
├── api.ts                      # API calls (adminCustomersApi)
├── hooks.ts                    # React Query hooks
├── types.ts                    # TypeScript interfaces
├── data.ts                     # Mock data & constants
├── index.ts                    # Public exports
└── components/
    ├── AdminCustomersHeader.tsx
    ├── AdminCustomersToolbar.tsx
    ├── AdminCustomersTabs.tsx
    ├── AdminCustomersTable.tsx
    ├── AdminCustomersTableRow.tsx
    ├── AdminCustomersTableFooter.tsx
    └── index.ts
```

## API Endpoints (Sẽ được implement ở backend)

- `GET /api/admin/customers` - Lấy tất cả customers
- `GET /api/admin/customer/{id}` - Lấy customer theo ID
- `GET /api/admin/customers/search?keyword={keyword}` - Tìm kiếm customers
- `DELETE /api/admin/customer/{id}` - Xóa customer
- `POST /api/admin/customer` - Thêm customer mới
- `PUT /api/admin/customer/{id}` - Cập nhật customer

## Hooks

- `useAdminCustomers()` - Lấy tất cả customers
- `useAdminCustomerById(id)` - Lấy customer theo ID
- `useSearchAdminCustomers(keyword)` - Tìm kiếm customers
- `useDeleteAdminCustomer()` - Mutation để xóa customer
- `useCreateAdminCustomer()` - Mutation để tạo customer
- `useUpdateAdminCustomer()` - Mutation để cập nhật customer

## Types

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

## Sử dụng

```tsx
import { 
    useAdminCustomers, 
    useDeleteAdminCustomer,
    type Customer 
} from '@/features/profile/admin/customers'

function MyComponent() {
    const { data: customers, isLoading } = useAdminCustomers()
    const { mutate: deleteCustomer } = useDeleteAdminCustomer()
    
    // ...
}
```

## Route

- Path: `/my-space/admin/customers`
- Component: `AdminCustomersPage` trong `pages/profile/admin/customers/`
- Menu: Admin Area > Tài khoản
