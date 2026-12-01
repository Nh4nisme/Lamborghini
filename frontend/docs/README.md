# 📚 Frontend Documentation

> Tài liệu hướng dẫn cho các developers làm việc với frontend Lamborghini

## 📖 Available Guides

### 🔔 Toast Notifications
- **[TOAST_GUIDE.md](./TOAST_GUIDE.md)** - Hướng dẫn đầy đủ về Toast system
- **[TOAST_QUICK_REF.md](./TOAST_QUICK_REF.md)** - Quick reference / Cheat sheet
- **[TOAST_EXAMPLES.md](./TOAST_EXAMPLES.md)** - Real code examples từ project

#### Toast là gì?
Toast là hệ thống thông báo UI hiện đại, thay thế cho `alert()` xấu xí. Toast xuất hiện ở góc phải trên màn hình, tự động biến mất sau 4 giây.

#### Khi nào dùng Toast?
- ✅ Thao tác thành công (save, update, delete)
- ✅ Hiển thị lỗi từ API
- ✅ Cảnh báo người dùng
- ✅ Thông báo thông tin chung
- ❌ KHÔNG dùng cho confirm dialog (vẫn dùng `window.confirm()`)

#### Quick Start
```tsx
import { useToast } from '@/contexts/ToastContext'

function MyComponent() {
    const toast = useToast()
    
    toast.success('Thành công!')
    toast.error('Có lỗi!')
    toast.warning('Cảnh báo!')
    toast.info('Thông tin')
}
```

---

## 🗂️ Docs Structure

```
frontend/docs/
├── README.md                  ← Bạn đang đọc file này
├── TOAST_GUIDE.md            ← Full guide cho Toast
└── TOAST_QUICK_REF.md        ← Cheat sheet nhanh
```

---

## 🚀 For New Developers

Nếu bạn mới tham gia dự án:

1. **Đọc TOAST_QUICK_REF.md** (5 phút) - Hiểu cách dùng toast cơ bản
2. **Xem TOAST_EXAMPLES.md** (10 phút) - Học từ real code examples
3. **Thực hành** - Copy/paste patterns vào code của bạn
4. **Đọc TOAST_GUIDE.md** (15 phút) - Hiểu sâu hơn về best practices khi cần

---

## 📝 Contributing

Nếu bạn thêm feature mới hoặc pattern hay, vui lòng:
1. Tạo file `.md` tương ứng trong `frontend/docs/`
2. Update file `README.md` này
3. Commit với message: `docs: Add guide for [feature name]`

---

## 🔗 Related Resources

### Project Structure
```
frontend/src/
├── contexts/          ← Toast, Auth contexts
├── components/        ← Shared components
├── features/          ← Feature modules
├── pages/            ← Page components
└── docs/             ← Documentation (you are here)
```

### Tech Stack
- **React 18** + **TypeScript**
- **React Router 6** - Routing
- **React Query (TanStack Query)** - Data fetching
- **Tailwind CSS v4** - Styling
- **Three.js** - 3D configurator

---

## 📞 Need Help?

1. Đọc docs trong folder này
2. Tìm kiếm trong codebase với pattern tương tự
3. Hỏi team lead hoặc tech lead
4. Check skills trong OpenCode: `lamborghini-project`, `lamborghini-ui`, `lamborghini-debug`

---

**Last updated:** 2026-12-01
