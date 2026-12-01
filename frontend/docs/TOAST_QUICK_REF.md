# 🔔 Toast Quick Reference

> Cheat sheet nhanh cho Toast Notifications

## 🚀 Cách dùng (3 bước)

```tsx
// 1. Import
import { useToast } from '../../../../contexts/ToastContext'

// 2. Init trong component
const toast = useToast()

// 3. Gọi toast
toast.success('Thành công!')
toast.error('Có lỗi!')
toast.warning('Cảnh báo!')
toast.info('Thông tin')
```

---

## 🎨 4 loại Toast

| Type | Khi nào dùng | Cú pháp | Màu |
|------|-------------|---------|-----|
| **Success** | Thao tác thành công | `toast.success('Message')` | 🟢 Green |
| **Error** | Có lỗi xảy ra | `toast.error('Message')` | 🔴 Red |
| **Warning** | Cảnh báo | `toast.warning('Message')` | 🟡 Yellow |
| **Info** | Thông tin chung | `toast.info('Message')` | 🔵 Blue |

---

## 💡 Examples

### ✅ Save/Update thành công
```tsx
toast.success('Lưu cấu hình thành công!')
toast.success('Cập nhật thông tin thành công!')
```

### ❌ Error từ API
```tsx
onError: (error) => {
    toast.error('Cập nhật thất bại: ' + error.message)
}
```

### 🚫 Permission denied
```tsx
if (!hasPermission) {
    toast.error('Bạn không có quyền thực hiện thao tác này!')
    return
}
```

### 🚧 Feature chưa có
```tsx
toast.info('Tính năng đang phát triển')
```

### 🗑️ Delete với confirm
```tsx
if (window.confirm('Bạn chắc chắn muốn xóa?')) {
    deleteItem(id, {
        onSuccess: () => toast.success('Đã xóa thành công!'),
        onError: (error) => toast.error('Xóa thất bại: ' + error.message)
    })
}
```

---

## ✅ DO vs ❌ DON'T

| ✅ DO | ❌ DON'T |
|-------|----------|
| `toast.success('OK!')` | `alert('OK!')` |
| `toast.error('Error!')` | `window.alert('Error!')` |
| Ngắn gọn, rõ ràng | Message dài 3-4 dòng |
| Dùng đúng type | Dùng success cho error |

---

## 🔧 Common Patterns

### React Query Mutation
```tsx
const { mutate } = useMutation()

mutate(data, {
    onSuccess: () => toast.success('Thành công!'),
    onError: (e) => toast.error('Lỗi: ' + e.message)
})
```

### Async/Await
```tsx
try {
    await saveData()
    toast.success('Lưu thành công!')
} catch (error) {
    toast.error('Lỗi: ' + error.message)
}
```

### Permission Check
```tsx
if (!isAdmin) {
    toast.error('Không có quyền!')
    return
}
```

---

## 🎯 Tips

- Toast tự động đóng sau **4 giây**
- Có thể đóng thủ công bằng nút **×**
- Có thể hiển thị nhiều toast cùng lúc
- Responsive, hoạt động tốt trên mobile
- Message nên < 50 ký tự

---

## 📁 Import Paths (theo vị trí file)

```tsx
// Từ pages/profile/admin/customers/
import { useToast } from '../../../../contexts/ToastContext'

// Từ pages/profile/
import { useToast } from '../../contexts/ToastContext'

// Từ components/
import { useToast } from '../contexts/ToastContext'

// Hoặc dùng alias (nếu đã config)
import { useToast } from '@/contexts/ToastContext'
```

---

## 🐛 Troubleshooting

**Toast không hiển thị?**
- Kiểm tra `ToastProvider` trong `App.tsx`
- Kiểm tra import path đúng chưa

**TypeScript lỗi?**
- Điều chỉnh số lượng `../` trong import path

---

**Full docs:** [`TOAST_GUIDE.md`](./TOAST_GUIDE.md)
