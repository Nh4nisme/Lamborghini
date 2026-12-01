# 🎯 Toast Examples - Real Code

> Các ví dụ thực tế từ codebase Lamborghini

## 📂 Source Files

Các examples này được lấy từ:
- `frontend/src/pages/profile/admin/customers/AdminCustomersPage.tsx`
- `frontend/src/pages/profile/admin/customers/AdminCustomerDetailPage.tsx`

---

## Example 1: Delete Customer (AdminCustomersPage)

### Code

```tsx
import { useToast } from '../../../../contexts/ToastContext'
import { useDeleteAdminCustomer } from '../../../../features/profile/admin/customers'

export default function AdminCustomersPage() {
    const toast = useToast()
    const { user } = useAuth()
    const { mutate: deleteCustomer } = useDeleteAdminCustomer()
    const isSuperAdmin = user?.vaiTro === 'SUPER_ADMIN'

    const handleDelete = (customer: Customer) => {
        // 1. Check permission
        if (!isSuperAdmin) {
            toast.error('Bạn không có quyền xóa customer')
            return
        }
        
        // 2. Confirm với user (vẫn dùng window.confirm cho hành động nguy hiểm)
        if (window.confirm(
            `Xóa tài khoản ${customer.name}?\n\n` +
            `Lưu ý: Không thể xóa nếu khách hàng đã có lịch hẹn trong hệ thống.`
        )) {
            // 3. Delete với toast feedback
            deleteCustomer(parseInt(customer.id), {
                onSuccess: () => {
                    toast.success('Đã xóa tài khoản customer thành công!')
                },
                onError: (error) => {
                    toast.error('Xóa thất bại: ' + error.message)
                },
            })
        }
    }

    return (
        <button onClick={() => handleDelete(customer)}>
            Xóa
        </button>
    )
}
```

### Flow

```
1. User click "Xóa"
2. Check permission
   ├─ Không có quyền → toast.error('Bạn không có quyền...')
   └─ Có quyền → Continue
3. window.confirm('Xóa tài khoản X?')
   ├─ Cancel → Do nothing
   └─ OK → Call API
4. API Response
   ├─ Success → toast.success('Đã xóa thành công!')
   └─ Error → toast.error('Xóa thất bại: ' + error.message)
```

### UI Flow

```
┌───────────────────────────────────────┐
│  [Xóa]  ← User clicks                 │
└───────────────────────────────────────┘
              ↓
┌───────────────────────────────────────┐
│  Xác nhận xóa tài khoản John Doe?     │
│                                       │
│  [Hủy]  [OK]  ← window.confirm       │
└───────────────────────────────────────┘
              ↓ OK
┌───────────────────────────────────────┐
│  Đang xử lý...                        │
└───────────────────────────────────────┘
              ↓
┌───────────────────────────────────────┐
│ ✓  Đã xóa tài khoản customer      [×] │  ← toast.success
│    thành công!                        │
└───────────────────────────────────────┘
```

---

## Example 2: Update Customer (AdminCustomerDetailPage)

### Code

```tsx
import { useToast } from '../../../../contexts/ToastContext'
import { useUpdateAdminCustomer } from '../../../../features/profile/admin/customers/hooks'

export default function AdminCustomerDetailPage() {
    const toast = useToast()
    const { id = '' } = useParams()
    const { mutate: updateCustomer, isPending: isUpdating } = useUpdateAdminCustomer()

    const handleUpdate = (data: { 
        hoTen: string
        email: string
        sdt: string
        maQuocGia: string 
    }) => {
        updateCustomer(
            { maKH: parseInt(id), data },
            {
                onSuccess: () => {
                    toast.success('Cập nhật thông tin customer thành công!')
                },
                onError: (error) => {
                    toast.error('Cập nhật thất bại: ' + error.message)
                },
            }
        )
    }

    return (
        <CustomerDetailForm
            customer={customer}
            onSubmit={handleUpdate}
            isSubmitting={isUpdating}
        />
    )
}
```

### Flow

```
1. User edit form và click "Lưu"
2. Form validation (client-side)
   ├─ Invalid → Show validation errors (không dùng toast)
   └─ Valid → Continue
3. Call API với React Query mutation
4. API Response
   ├─ Success → toast.success('Cập nhật thành công!')
   └─ Error → toast.error('Cập nhật thất bại: ' + error.message)
```

### UI Flow

```
┌───────────────────────────────────────┐
│  Họ tên:   [John Doe Updated     ]   │
│  Email:    [john@example.com     ]   │
│  SĐT:      [+84123456789         ]   │
│                                       │
│  [Hủy]  [Lưu]  ← User clicks Lưu     │
└───────────────────────────────────────┘
              ↓
┌───────────────────────────────────────┐
│  [Lưu...]  ← isUpdating = true        │
└───────────────────────────────────────┘
              ↓
┌───────────────────────────────────────┐
│ ✓  Cập nhật thông tin customer     [×]│  ← toast.success
│    thành công!                        │
└───────────────────────────────────────┘
```

---

## Example 3: Feature Not Available

### Code

```tsx
import { useToast } from '../../../../contexts/ToastContext'

export default function AdminCustomersPage() {
    const toast = useToast()

    return (
        <AdminCustomersToolbar
            query={query}
            onQueryChange={setQuery}
            onFilter={() => toast.info('Tính năng đang phát triển')}
        />
    )
}
```

### UI Flow

```
┌───────────────────────────────────────┐
│  [🔍 Tìm kiếm]  [Filter ▼]           │
└───────────────────────────────────────┘
                      ↓ User clicks Filter
┌───────────────────────────────────────┐
│ ⓘ  Tính năng đang phát triển      [×] │  ← toast.info
└───────────────────────────────────────┘
```

---

## Example 4: Permission Check Before Action

### Code

```tsx
import { useToast } from '../../../../contexts/ToastContext'
import { useAuth } from '../../../../contexts/AuthContext'

export default function AdminCustomersPage() {
    const toast = useToast()
    const { user } = useAuth()
    const isSuperAdmin = user?.vaiTro === 'SUPER_ADMIN'

    const handleDelete = (customer: Customer) => {
        // Early return với toast nếu không có quyền
        if (!isSuperAdmin) {
            toast.error('Bạn không có quyền xóa customer')
            return
        }
        
        // Proceed with delete...
    }

    return (
        <AdminCustomersTable
            customers={customers}
            onDelete={isSuperAdmin ? handleDelete : undefined}
        />
    )
}
```

### UI Flow

```
SUPER_ADMIN:
  [Xóa] button enabled
    ↓ Click
  Confirm dialog → Delete → toast.success()

ADMIN_QUAN_LY_SHOWROOM:
  [Xóa] button disabled (không hiển thị)
  
Nếu somehow vẫn gọi được handleDelete:
    ↓
  ┌───────────────────────────────────────┐
  │ ✗  Bạn không có quyền xóa          [×]│  ← toast.error
  │    customer                           │
  └───────────────────────────────────────┘
```

---

## Example 5: Multiple Operations

### Code (Hypothetical)

```tsx
import { useToast } from '../../../../contexts/ToastContext'

export default function BulkActionsPage() {
    const toast = useToast()

    const handleBulkDelete = async (customerIds: number[]) => {
        toast.info(`Đang xóa ${customerIds.length} khách hàng...`)
        
        let successCount = 0
        let errorCount = 0
        
        for (const id of customerIds) {
            try {
                await deleteCustomer(id)
                successCount++
            } catch (error) {
                errorCount++
            }
        }
        
        // Final summary toast
        if (errorCount === 0) {
            toast.success(`Đã xóa ${successCount} khách hàng thành công!`)
        } else if (successCount === 0) {
            toast.error(`Xóa thất bại tất cả ${errorCount} khách hàng!`)
        } else {
            toast.warning(
                `Xóa thành công ${successCount}, thất bại ${errorCount}`
            )
        }
    }

    return (
        <button onClick={handleBulkDelete}>
            Xóa nhiều
        </button>
    )
}
```

### UI Flow

```
1. User select 5 customers
2. Click "Xóa nhiều"
   ↓
┌───────────────────────────────────────┐
│ ⓘ  Đang xóa 5 khách hàng...        [×]│  ← toast.info
└───────────────────────────────────────┘
   ↓ Processing...
┌───────────────────────────────────────┐
│ ⚠  Xóa thành công 3, thất bại 2    [×]│  ← toast.warning
└───────────────────────────────────────┘

Hoặc nếu tất cả thành công:
┌───────────────────────────────────────┐
│ ✓  Đã xóa 5 khách hàng thành công! [×]│  ← toast.success
└───────────────────────────────────────┘
```

---

## Common Patterns Summary

### 1. CRUD Operations

```tsx
// Create
onSuccess: () => toast.success('Tạo thành công!')
onError: (e) => toast.error('Tạo thất bại: ' + e.message)

// Read
// Không cần toast, dùng loading UI

// Update
onSuccess: () => toast.success('Cập nhật thành công!')
onError: (e) => toast.error('Cập nhật thất bại: ' + e.message)

// Delete
onSuccess: () => toast.success('Đã xóa thành công!')
onError: (e) => toast.error('Xóa thất bại: ' + e.message)
```

### 2. Permission Checks

```tsx
if (!hasPermission) {
    toast.error('Bạn không có quyền thực hiện thao tác này!')
    return
}
```

### 3. Feature Not Available

```tsx
onClick={() => toast.info('Tính năng đang phát triển')}
```

### 4. Validation Errors

```tsx
// Client-side validation: Hiển thị trong form, KHÔNG dùng toast
// Server-side validation: Dùng toast.error()

catch (error) {
    if (error.status === 400) {
        toast.error('Dữ liệu không hợp lệ: ' + error.message)
    }
}
```

---

## Decision Tree: Dùng Toast Nào?

```
Thao tác thành công?
├─ Yes → toast.success()
└─ No → Continue

Có lỗi xảy ra?
├─ Yes → toast.error()
└─ No → Continue

Muốn cảnh báo user?
├─ Yes (không phải lỗi) → toast.warning()
└─ No → Continue

Thông tin chung / Feature chưa có?
└─ Yes → toast.info()
```

---

## Anti-Patterns ❌

### 1. Dùng toast cho validation errors trong form

**❌ KHÔNG:**
```tsx
if (!email.includes('@')) {
    toast.error('Email không hợp lệ!')
}
```

**✅ TỐT:**
```tsx
// Hiển thị error message bên dưới input
<input />
{errors.email && <span className="text-red-500">{errors.email}</span>}
```

### 2. Toast quá dài

**❌ KHÔNG:**
```tsx
toast.success(
    'Cập nhật thông tin tài khoản khách hàng của bạn đã được thực hiện ' +
    'thành công và dữ liệu đã được lưu vào cơ sở dữ liệu!'
)
```

**✅ TỐT:**
```tsx
toast.success('Cập nhật thành công!')
```

### 3. Dùng success toast cho error

**❌ KHÔNG:**
```tsx
onError: () => toast.success('Có lỗi xảy ra')  // ← Sai type!
```

**✅ TỐT:**
```tsx
onError: (e) => toast.error('Có lỗi xảy ra: ' + e.message)
```

---

## 📚 More Resources

- [TOAST_GUIDE.md](./TOAST_GUIDE.md) - Full documentation
- [TOAST_QUICK_REF.md](./TOAST_QUICK_REF.md) - Quick reference

---

**Last updated:** 2026-12-01
