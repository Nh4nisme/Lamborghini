# 🔔 Toast Notifications Guide

> Hệ thống thông báo toast cho dự án Lamborghini - Thay thế alert() bằng UI đẹp mắt và chuyên nghiệp

## 📚 Mục lục

- [Giới thiệu](#giới-thiệu)
- [Cài đặt](#cài-đặt)
- [Cách sử dụng cơ bản](#cách-sử-dụng-cơ-bản)
- [Các loại Toast](#các-loại-toast)
- [Best Practices](#best-practices)
- [Examples](#examples)
- [Troubleshooting](#troubleshooting)

---

## 🎯 Giới thiệu

Toast Notifications là hệ thống thông báo nhẹ, không làm gián đoạn trải nghiệm người dùng. Toast xuất hiện ở **góc phải trên màn hình**, tự động biến mất sau **4 giây**, và có thể đóng thủ công bằng nút **×**.

### ✨ Tính năng

- ✅ 4 loại toast: Success, Error, Warning, Info
- ✅ Auto-dismiss sau 4 giây
- ✅ Manual close button
- ✅ Smooth animations (slide-in + fade-in)
- ✅ Backdrop blur effect
- ✅ Responsive design
- ✅ Lamborghini brand colors
- ✅ TypeScript support

### 🎨 Design

```
┌──────────────────────────────────────────┐
│ ✓  Thành công!                       [×] │  ← Success (Green + CheckCircle)
└──────────────────────────────────────────┘

┌──────────────────────────────────────────┐
│ ✗  Có lỗi xảy ra!                    [×] │  ← Error (Red + XCircle)
└──────────────────────────────────────────┘

┌──────────────────────────────────────────┐
│ ⚠  Cảnh báo!                         [×] │  ← Warning (Yellow + AlertCircle)
└──────────────────────────────────────────┘

┌──────────────────────────────────────────┐
│ ⓘ  Thông tin                         [×] │  ← Info (Blue + AlertCircle)
└──────────────────────────────────────────┘
```

---

## 🔧 Cài đặt

### 1. Toast đã được tích hợp sẵn

Toast system đã được setup trong `App.tsx`:

```tsx
// frontend/src/App.tsx
import { ToastProvider } from './contexts/ToastContext'

function App() {
    return (
        <AuthProvider>
            <ToastProvider>  {/* ← Toast available globally */}
                <AppContent />
            </ToastProvider>
        </AuthProvider>
    )
}
```

### 2. Import hook vào component

```tsx
import { useToast } from '../../../../contexts/ToastContext'
```

**Lưu ý:** Điều chỉnh đường dẫn `../../../../` tùy vị trí file của bạn.

---

## 🚀 Cách sử dụng cơ bản

### Step 1: Import hook

```tsx
import { useToast } from '@/contexts/ToastContext'

function MyComponent() {
    const toast = useToast()
    
    // Sử dụng toast ở đây
}
```

### Step 2: Gọi toast

```tsx
// Success
toast.success('Cập nhật thành công!')

// Error
toast.error('Có lỗi xảy ra, vui lòng thử lại!')

// Warning
toast.warning('Vui lòng kiểm tra lại thông tin!')

// Info
toast.info('Tính năng đang phát triển')
```

### ❌ KHÔNG làm thế này

```tsx
alert('Thành công!')           // ← Outdated, xấu
window.alert('Có lỗi!')        // ← Outdated, xấu
confirm('Bạn chắc chắn?')      // ← Dùng confirm() cho hành động nguy hiểm
```

### ✅ LÀM thế này

```tsx
toast.success('Thành công!')   // ← Modern, đẹp
toast.error('Có lỗi!')         // ← Modern, đẹp

// Với confirm, vẫn dùng window.confirm() cho các hành động nguy hiểm
if (window.confirm('Bạn chắc chắn muốn xóa?')) {
    // Delete action
    toast.success('Đã xóa thành công!')
}
```

---

## 🎨 Các loại Toast

### 1. Success Toast (Green)

**Khi nào dùng:**
- Thao tác thành công (save, update, delete, create)
- API call thành công
- Form submit thành công

**Cú pháp:**
```tsx
toast.success(message: string)
```

**Ví dụ:**
```tsx
// Sau khi save
toast.success('Lưu cấu hình thành công!')

// Sau khi update
toast.success('Cập nhật thông tin customer thành công!')

// Sau khi delete
toast.success('Đã xóa tài khoản thành công!')

// Sau khi create
toast.success('Tạo lịch hẹn thành công!')
```

---

### 2. Error Toast (Red)

**Khi nào dùng:**
- API call thất bại
- Validation error
- Permission denied
- Network error
- Backend trả lỗi

**Cú pháp:**
```tsx
toast.error(message: string)
```

**Ví dụ:**
```tsx
// API error
toast.error('Không thể kết nối server, vui lòng thử lại!')

// Validation error
toast.error('Email không hợp lệ!')

// Permission denied
toast.error('Bạn không có quyền thực hiện thao tác này!')

// Backend error với message động
onError: (error) => {
    toast.error('Xóa thất bại: ' + error.message)
}
```

---

### 3. Warning Toast (Yellow)

**Khi nào dùng:**
- Cảnh báo người dùng (không phải lỗi nghiêm trọng)
- Dữ liệu gần hết hạn
- Quota gần đạt giới hạn
- Khuyến nghị hành động

**Cú pháp:**
```tsx
toast.warning(message: string)
```

**Ví dụ:**
```tsx
// Cảnh báo
toast.warning('Lịch hẹn của bạn sắp đến hạn!')

// Dữ liệu không tối ưu
toast.warning('Vui lòng điền đầy đủ thông tin để có trải nghiệm tốt hơn!')

// Quota
toast.warning('Bạn đã sử dụng 90% dung lượng lưu trữ!')
```

---

### 4. Info Toast (Blue)

**Khi nào dùng:**
- Thông báo thông tin chung
- Tính năng đang phát triển
- Hướng dẫn sử dụng
- System notification

**Cú pháp:**
```tsx
toast.info(message: string)
```

**Ví dụ:**
```tsx
// Tính năng đang phát triển
toast.info('Tính năng đang phát triển')

// Thông tin hướng dẫn
toast.info('Nhấn Ctrl+S để lưu nhanh')

// System notification
toast.info('Hệ thống sẽ bảo trì vào 2h sáng ngày mai')
```

---

## 💡 Best Practices

### 1. Message nên ngắn gọn, rõ ràng

✅ **TỐT:**
```tsx
toast.success('Lưu thành công!')
toast.error('Không thể xóa khách hàng có lịch hẹn')
```

❌ **KHÔNG TỐT:**
```tsx
toast.success('Dữ liệu của bạn đã được lưu thành công vào hệ thống!')
toast.error('Có một lỗi xảy ra trong quá trình xóa tài khoản khách hàng này do khách hàng này có lịch hẹn tồn tại trong hệ thống')
```

---

### 2. Sử dụng đúng loại toast

| Tình huống | Toast Type | Icon |
|------------|-----------|------|
| Thao tác thành công | `success` | ✓ CheckCircle |
| Có lỗi xảy ra | `error` | ✗ XCircle |
| Cảnh báo | `warning` | ⚠ AlertCircle |
| Thông tin chung | `info` | ⓘ AlertCircle |

---

### 3. Timing

- Toast tự động biến mất sau **4 giây**
- Không cần lo về việc clear toast
- User có thể đóng thủ công bằng nút **×**

---

### 4. Multiple toasts

Toast system hỗ trợ **nhiều toast cùng lúc**, chúng sẽ xếp chồng lên nhau:

```tsx
toast.info('Đang xử lý...')
setTimeout(() => toast.success('Hoàn tất!'), 2000)
```

---

### 5. Trong React Query

```tsx
const { mutate: updateCustomer } = useUpdateAdminCustomer()

const handleUpdate = (data) => {
    updateCustomer(
        { maKH: id, data },
        {
            onSuccess: () => {
                toast.success('Cập nhật thành công!')
            },
            onError: (error) => {
                toast.error('Cập nhật thất bại: ' + error.message)
            },
        }
    )
}
```

---

### 6. Trong async/await

```tsx
const handleSave = async () => {
    try {
        await saveConfiguration(config)
        toast.success('Lưu cấu hình thành công!')
    } catch (error) {
        toast.error('Lưu thất bại: ' + error.message)
    }
}
```

---

## 📖 Examples

### Example 1: Form Submit

```tsx
import { useToast } from '@/contexts/ToastContext'

function ProfileForm() {
    const toast = useToast()
    const { mutate: updateProfile } = useUpdateProfile()

    const handleSubmit = (data) => {
        updateProfile(data, {
            onSuccess: () => {
                toast.success('Cập nhật thông tin thành công!')
            },
            onError: (error) => {
                toast.error('Cập nhật thất bại: ' + error.message)
            },
        })
    }

    return (
        <form onSubmit={handleSubmit}>
            {/* form fields */}
        </form>
    )
}
```

---

### Example 2: Delete Action

```tsx
import { useToast } from '@/contexts/ToastContext'

function CustomerList() {
    const toast = useToast()
    const { mutate: deleteCustomer } = useDeleteCustomer()

    const handleDelete = (customer) => {
        // Vẫn dùng confirm() cho hành động nguy hiểm
        if (window.confirm(`Xóa tài khoản ${customer.name}?`)) {
            deleteCustomer(customer.id, {
                onSuccess: () => {
                    toast.success('Đã xóa tài khoản thành công!')
                },
                onError: (error) => {
                    toast.error('Xóa thất bại: ' + error.message)
                },
            })
        }
    }

    return (
        <button onClick={handleDelete}>Xóa</button>
    )
}
```

---

### Example 3: Multiple Steps

```tsx
import { useToast } from '@/contexts/ToastContext'

function ConfiguratorSave() {
    const toast = useToast()

    const handleSave = async () => {
        toast.info('Đang lưu cấu hình...')
        
        try {
            await saveConfiguration(config)
            toast.success('Lưu cấu hình thành công!')
            
            // Tiếp tục với step khác
            await generatePreview()
            toast.success('Tạo preview thành công!')
            
        } catch (error) {
            toast.error('Có lỗi xảy ra: ' + error.message)
        }
    }

    return (
        <button onClick={handleSave}>Lưu</button>
    )
}
```

---

### Example 4: Permission Check

```tsx
import { useToast } from '@/contexts/ToastContext'
import { useAuth } from '@/contexts/AuthContext'

function AdminAction() {
    const toast = useToast()
    const { user } = useAuth()

    const handleAdminAction = () => {
        if (user?.vaiTro !== 'SUPER_ADMIN') {
            toast.error('Bạn không có quyền thực hiện thao tác này!')
            return
        }

        // Proceed with action
        performAdminAction()
        toast.success('Thao tác thành công!')
    }

    return (
        <button onClick={handleAdminAction}>Admin Action</button>
    )
}
```

---

### Example 5: Feature Not Available

```tsx
import { useToast } from '@/contexts/ToastContext'

function FeatureButton() {
    const toast = useToast()

    const handleClick = () => {
        toast.info('Tính năng đang phát triển')
    }

    return (
        <button onClick={handleClick}>Export PDF</button>
    )
}
```

---

## 🐛 Troubleshooting

### 1. Toast không hiển thị

**Nguyên nhân:**
- ToastProvider chưa được wrap trong App.tsx
- Import sai đường dẫn

**Giải pháp:**
```tsx
// Kiểm tra App.tsx
<ToastProvider>
    <AppContent />
</ToastProvider>

// Kiểm tra import
import { useToast } from '@/contexts/ToastContext' // Đúng
import { useToast } from './ToastContext'          // Sai path
```

---

### 2. TypeScript error

**Lỗi:**
```
Cannot find module '@/contexts/ToastContext'
```

**Giải pháp:**
```tsx
// Điều chỉnh relative path từ file của bạn
import { useToast } from '../../../../contexts/ToastContext'

// Hoặc setup path alias trong tsconfig.json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

---

### 3. Toast bị chồng lên UI

**Nguyên nhân:**
- z-index của toast chưa đủ cao

**Giải pháp:**
```tsx
// ToastContext.tsx đã set z-50 (rất cao)
<div className="fixed top-4 right-4 z-50">
    {/* toasts */}
</div>
```

---

### 4. Toast không tự động đóng

**Nguyên nhân:**
- setTimeout bị clear sớm
- Component unmount trước khi toast đóng

**Giải pháp:**
Toast system đã handle cleanup tự động, không cần lo!

---

## 📁 File Structure

```
frontend/src/
├── contexts/
│   ├── AuthContext.tsx
│   └── ToastContext.tsx          ← Toast system
├── App.tsx                        ← ToastProvider wraps here
└── pages/
    └── profile/
        └── admin/
            └── customers/
                ├── AdminCustomersPage.tsx           ← Using toast
                └── AdminCustomerDetailPage.tsx      ← Using toast
```

---

## 🎓 Summary

| DO ✅ | DON'T ❌ |
|-------|----------|
| `toast.success('Thành công!')` | `alert('Thành công!')` |
| `toast.error('Có lỗi!')` | `alert('Có lỗi!')` |
| Ngắn gọn, rõ ràng | Message dài dòng |
| Dùng đúng type (success/error/warning/info) | Dùng sai type |
| Import từ `ToastContext` | Import từ external library |

---

## 🚀 Quick Reference

```tsx
// 1. Import
import { useToast } from '@/contexts/ToastContext'

// 2. Init
const toast = useToast()

// 3. Use
toast.success('Thành công!')        // Green + CheckCircle
toast.error('Có lỗi!')              // Red + XCircle
toast.warning('Cảnh báo!')          // Yellow + AlertCircle
toast.info('Thông tin')             // Blue + AlertCircle
```

---

## 📞 Support

Nếu có thắc mắc hoặc gặp vấn đề, hãy:
1. Đọc lại guide này
2. Xem examples trong code
3. Hỏi team lead hoặc tech lead

---

**Made with 🔔 by Lamborghini Dev Team**

Last updated: 2026-12-01
