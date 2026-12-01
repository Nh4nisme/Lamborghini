# ✅ ConfirmDialog Component - Complete Implementation

> **Custom confirmation dialog** thay thế `window.confirm()` với Lamborghini brand styling

**Ngày hoàn thành:** 2026-12-01  
**Status:** ✅ **PRODUCTION READY**

---

## 🎯 Overview

### Problem
- `window.confirm()` xấu, không customize được
- Không phù hợp với brand identity Lamborghini
- Trải nghiệm người dùng kém

### Solution
Custom **ConfirmDialog** component với:
- ✅ Lamborghini brand colors (vàng + đen)
- ✅ Smooth animations (fade-in + zoom-in)
- ✅ Backdrop blur effect
- ✅ Keyboard support (ESC to close)
- ✅ Click outside to close
- ✅ Accessibility (ARIA labels, keyboard navigation)
- ✅ Responsive design
- ✅ 3 variants: danger, warning, info

---

## 🎨 Design System

### Colors (từ COLOR_PALETTE_GUIDE.md)
```css
Background:    #0a0a0a (lambo-dark-light)
Border:        #D8A016/30% (lambo-primary with opacity)
Text:          #ffffff (white)
Icon Danger:   #ef4444 (red-500)
Icon Warning:  #D8A016 (lambo-primary)
Icon Info:     #3b82f6 (blue-500)

Primary Button:   #D8A016 → #F9CE5C (hover) → #9F6B08 (pressed)
Secondary Button: white/20% border → white/5% bg (hover)
```

### Typography
```css
Header:  Barlow Condensed (font-family-barlow) - Uppercase
Content: Inter (default) - Regular
```

### Layout
```
┌─────────────────────────────────────────┐
│  CẢNH BÁO                           [×] │  ← Header (vàng)
├─────────────────────────────────────────┤
│  ⚠  Xóa tài khoản Customer?            │  ← Icon + Title
│     Xóa CU-002 - Trần Quốc Bảo?        │  ← Message
│     Thao tác này không thể hoàn tác.    │
├─────────────────────────────────────────┤
│  [   XÁC NHẬN XÓA   ]                  │  ← Primary (vàng)
│  [HỦY, GIỮ LẠI KHÁCH]                  │  ← Secondary (outline)
└─────────────────────────────────────────┘
```

---

## 📁 File Structure

```
frontend/src/
├── components/
│   └── feedback/
│       ├── ConfirmDialog.tsx         ← NEW: Dialog component
│       └── index.ts                   ← UPDATED: Export dialog
├── pages/profile/admin/customers/
│   ├── AdminCustomersPage.tsx        ← UPDATED: Using dialog
│   └── AdminCustomerDetailPage.tsx   ← UPDATED: Using dialog
└── features/profile/admin/customers/
    └── components/
        └── CustomerDetailForm.tsx    ← UPDATED: Simplified onDelete
```

---

## 🚀 Usage

### Basic Example

```tsx
import { useState } from 'react'
import { ConfirmDialog } from '@/components/feedback'

function MyComponent() {
    const [showDialog, setShowDialog] = useState(false)

    const handleDelete = () => {
        // Perform delete action
        console.log('Deleted!')
    }

    return (
        <>
            <button onClick={() => setShowDialog(true)}>
                Delete
            </button>

            <ConfirmDialog
                isOpen={showDialog}
                onClose={() => setShowDialog(false)}
                onConfirm={handleDelete}
                title="Xóa tài khoản này?"
                message="Thao tác này không thể hoàn tác."
                confirmText="Xác nhận xóa"
                cancelText="Hủy"
                variant="danger"
            />
        </>
    )
}
```

---

## 📖 API Reference

### Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `isOpen` | `boolean` | ✅ | - | Dialog visibility |
| `onClose` | `() => void` | ✅ | - | Called when dialog closes |
| `onConfirm` | `() => void` | ✅ | - | Called when user confirms |
| `title` | `string` | ✅ | - | Dialog title |
| `message` | `string` | ✅ | - | Dialog message |
| `confirmText` | `string` | ❌ | `'Xác nhận'` | Confirm button text |
| `cancelText` | `string` | ❌ | `'Hủy'` | Cancel button text |
| `variant` | `'danger'` \| `'warning'` \| `'info'` | ❌ | `'danger'` | Icon color variant |

### Variants

#### 1. Danger (Red)
```tsx
variant="danger"  // Icon: red-500
```
**Use when:**
- Deleting data
- Irreversible actions
- Critical operations

#### 2. Warning (Yellow/Gold)
```tsx
variant="warning"  // Icon: lambo-primary
```
**Use when:**
- Important but not critical
- Requires caution
- Data loss possible

#### 3. Info (Blue)
```tsx
variant="info"  // Icon: blue-500
```
**Use when:**
- Confirmation needed
- No data loss
- General confirmations

---

## 💡 Real-World Examples

### Example 1: Delete Customer (AdminCustomersPage)

```tsx
import { useState } from 'react'
import { ConfirmDialog } from '../../../../components/feedback'
import { useDeleteAdminCustomer } from '../../../../features/profile/admin/customers'
import { useToast } from '../../../../contexts/ToastContext'

export default function AdminCustomersPage() {
    const toast = useToast()
    const { mutate: deleteCustomer } = useDeleteAdminCustomer()
    
    // Dialog state
    const [confirmDialog, setConfirmDialog] = useState<{
        isOpen: boolean
        customer: Customer | null
    }>({ isOpen: false, customer: null })

    const handleDelete = (customer: Customer) => {
        // Open dialog
        setConfirmDialog({ isOpen: true, customer })
    }
    
    const confirmDelete = () => {
        const customer = confirmDialog.customer
        if (!customer) return
        
        deleteCustomer(parseInt(customer.id), {
            onSuccess: () => {
                toast.success('Đã xóa tài khoản customer thành công!')
            },
            onError: (error) => {
                toast.error('Xóa thất bại: ' + error.message)
            },
        })
    }

    return (
        <>
            {/* ... other UI ... */}
            
            <ConfirmDialog
                isOpen={confirmDialog.isOpen}
                onClose={() => setConfirmDialog({ isOpen: false, customer: null })}
                onConfirm={confirmDelete}
                title={`Xóa tài khoản ${confirmDialog.customer?.name}?`}
                message={`Xóa ${confirmDialog.customer?.code} - ${confirmDialog.customer?.name}? Thao tác này không thể hoàn tác.`}
                confirmText="Xác nhận xóa"
                cancelText="Hủy, giữ lại khách"
                variant="danger"
            />
        </>
    )
}
```

---

### Example 2: Delete Customer Detail Page

```tsx
import { useState } from 'react'
import { ConfirmDialog } from '../../../../components/feedback'
import { useDeleteAdminCustomer } from '../../../../features/profile/admin/customers/hooks'
import { useToast } from '../../../../contexts/ToastContext'

export default function AdminCustomerDetailPage() {
    const toast = useToast()
    const { data: customer } = useAdminCustomerById(id)
    const { mutate: deleteCustomer } = useDeleteAdminCustomer()
    
    const [confirmDialog, setConfirmDialog] = useState(false)

    const handleDelete = () => {
        setConfirmDialog(true)
    }
    
    const confirmDelete = () => {
        if (!customer) return
        
        deleteCustomer(parseInt(customer.id), {
            onSuccess: () => {
                toast.success('Đã xóa tài khoản customer thành công!')
                navigate('/my-space/admin/customers')
            },
            onError: (error) => {
                toast.error('Xóa thất bại: ' + error.message)
            },
        })
    }

    return (
        <>
            <CustomerDetailForm 
                customer={customer} 
                onDelete={handleDelete}  // Simple callback, no args
            />
            
            {customer && (
                <ConfirmDialog
                    isOpen={confirmDialog}
                    onClose={() => setConfirmDialog(false)}
                    onConfirm={confirmDelete}
                    title={`Xóa tài khoản ${customer.name}?`}
                    message={`Xóa ${customer.code} - ${customer.name}? Thao tác này không thể hoàn tác.`}
                    confirmText="Xác nhận xóa"
                    cancelText="Hủy, giữ lại khách"
                    variant="danger"
                />
            )}
        </>
    )
}
```

---

## ✨ Features

### 1. Keyboard Support
- **ESC** - Close dialog
- **Enter** - Confirm (autofocus on confirm button)
- **Tab** - Navigate between buttons

### 2. Click Outside to Close
Dialog đóng khi click vào backdrop (vùng tối bên ngoài)

### 3. Body Scroll Lock
Khi dialog mở, body không scroll được → focus vào dialog

### 4. Smooth Animations
```css
/* Tailwind classes */
animate-in fade-in-0 zoom-in-95 duration-200
```
- Fade in từ opacity 0 → 1
- Zoom in từ 95% → 100%
- Duration: 200ms

### 5. Accessibility (a11y)
```tsx
role="dialog"
aria-modal="true"
aria-labelledby="confirm-dialog-title"
aria-describedby="confirm-dialog-description"
```

### 6. Responsive Design
- Mobile: Full width với padding 16px
- Desktop: Max-width 448px

---

## 🎨 Customization

### Custom Buttons Text

```tsx
<ConfirmDialog
    // ...
    confirmText="Tiếp tục xóa"
    cancelText="Không, quay lại"
/>
```

### Custom Variants

```tsx
// Danger - Red icon
<ConfirmDialog variant="danger" {...props} />

// Warning - Yellow icon
<ConfirmDialog variant="warning" {...props} />

// Info - Blue icon
<ConfirmDialog variant="info" {...props} />
```

### Dynamic Content

```tsx
const [selectedItem, setSelectedItem] = useState<Item | null>(null)

<ConfirmDialog
    isOpen={!!selectedItem}
    onClose={() => setSelectedItem(null)}
    onConfirm={() => handleConfirm(selectedItem)}
    title={`Xóa ${selectedItem?.name}?`}
    message={`Mã: ${selectedItem?.code}`}
/>
```

---

## ⚠️ Best Practices

### ✅ DO

**1. Use for destructive actions**
```tsx
// Delete, Remove, Deactivate
<ConfirmDialog variant="danger" />
```

**2. Keep messages short**
```tsx
title="Xóa tài khoản này?"
message="Thao tác này không thể hoàn tác."
```

**3. Use clear button text**
```tsx
confirmText="Xác nhận xóa"
cancelText="Hủy"
```

**4. Close after action**
```tsx
onConfirm={() => {
    deleteItem()
    onClose()  // Auto-closed by dialog
}}
```

---

### ❌ DON'T

**1. Don't use for every confirmation**
```tsx
// ❌ BAD: Too trivial
<ConfirmDialog title="Bạn chắc chắn muốn tiếp tục?" />

// ✅ GOOD: Critical action
<ConfirmDialog title="Xóa tài khoản này?" variant="danger" />
```

**2. Don't use long messages**
```tsx
// ❌ BAD
message="Bạn có chắc chắn muốn xóa tài khoản này không? Hành động này sẽ xóa tất cả dữ liệu liên quan và không thể khôi phục. Vui lòng xác nhận trước khi tiếp tục."

// ✅ GOOD
message="Xóa CU-002 - Trần Quốc Bảo? Thao tác này không thể hoàn tác."
```

**3. Don't nest dialogs**
```tsx
// ❌ BAD: Dialog trong dialog
<ConfirmDialog isOpen={dialog1}>
    <ConfirmDialog isOpen={dialog2} />
</ConfirmDialog>

// ✅ GOOD: Close first, then open second
```

---

## 🔧 Technical Details

### Component Structure

```tsx
<div className="backdrop">           // Fixed overlay
    <div className="dialog-box">     // Modal box
        <div className="header">     // Title + Close
        <div className="content">    // Icon + Message
        <div className="footer">     // Buttons
    </div>
</div>
```

### Z-Index
```css
z-[9999]  /* Highest layer, above everything */
```

### Transitions
```css
/* Backdrop */
bg-black/80 backdrop-blur-sm

/* Dialog box */
animate-in fade-in-0 zoom-in-95 duration-200
```

---

## 🐛 Troubleshooting

### Dialog không hiển thị

**Problem:**
```tsx
<ConfirmDialog isOpen={false} />  // ❌ Always false
```

**Solution:**
```tsx
const [isOpen, setIsOpen] = useState(false)
<ConfirmDialog isOpen={isOpen} />
```

---

### Click confirm nhưng không có gì xảy ra

**Problem:**
```tsx
onConfirm={() => {}}  // ❌ Empty function
```

**Solution:**
```tsx
onConfirm={() => {
    deleteItem(id)
    // Dialog tự đóng
}}
```

---

### Dialog không đóng khi click outside

**Problem:**
Dialog đang hoạt động đúng. Click vào **backdrop** (vùng tối), không phải dialog box.

---

## 📊 Comparison

### Before (window.confirm)

```tsx
const handleDelete = (customer: Customer) => {
    if (window.confirm(`Xóa ${customer.name}?`)) {
        deleteCustomer(customer.id)
    }
}
```

**Problems:**
- ❌ Xấu, không brand
- ❌ Không customize được
- ❌ Blocking UI
- ❌ Khác nhau giữa browsers

---

### After (ConfirmDialog)

```tsx
const [dialog, setDialog] = useState(false)

const handleDelete = () => setDialog(true)

const confirmDelete = () => {
    deleteCustomer(customer.id)
}

<ConfirmDialog
    isOpen={dialog}
    onClose={() => setDialog(false)}
    onConfirm={confirmDelete}
    title="Xóa tài khoản này?"
    message="Thao tác không thể hoàn tác"
/>
```

**Benefits:**
- ✅ Đẹp, branded
- ✅ Fully customizable
- ✅ Non-blocking
- ✅ Consistent across browsers
- ✅ Keyboard + accessibility support

---

## 📈 Performance

### Bundle Size
```
ConfirmDialog.tsx: ~1.5 KB (minified + gzipped)
```

### Rendering
- Chỉ render khi `isOpen={true}`
- No re-renders khi props không đổi
- Smooth 60fps animations

---

## ✅ Testing Checklist

- [x] Open dialog with button click
- [x] Close dialog with X button
- [x] Close dialog with ESC key
- [x] Close dialog by clicking backdrop
- [x] Confirm action with confirm button
- [x] Cancel action with cancel button
- [x] Keyboard navigation works (Tab, Enter, ESC)
- [x] Body scroll locked when open
- [x] Animations smooth
- [x] Responsive on mobile
- [x] Accessibility attributes present
- [x] Works with dynamic content

---

## 🚀 Migration Guide

### Step 1: Replace window.confirm

**Before:**
```tsx
if (window.confirm('Xóa?')) {
    deleteItem()
}
```

**After:**
```tsx
const [dialog, setDialog] = useState(false)

<button onClick={() => setDialog(true)}>Xóa</button>

<ConfirmDialog
    isOpen={dialog}
    onClose={() => setDialog(false)}
    onConfirm={deleteItem}
    title="Xóa item này?"
/>
```

---

### Step 2: Import component

```tsx
import { ConfirmDialog } from '@/components/feedback'
```

---

### Step 3: Add state

```tsx
const [confirmDialog, setConfirmDialog] = useState(false)
```

---

### Step 4: Render dialog

```tsx
<ConfirmDialog
    isOpen={confirmDialog}
    onClose={() => setConfirmDialog(false)}
    onConfirm={handleConfirm}
    title="Your title"
    message="Your message"
/>
```

---

## 📚 Related Components

- **ToastContext** - For success/error notifications after confirm
- **LoadingScreen** - For loading states during async operations
- **ScrollToTop** - For page navigation after actions

---

## 🎓 Summary

**ConfirmDialog** là replacement hoàn chỉnh cho `window.confirm()` với:

✅ Lamborghini brand identity  
✅ Modern UX với animations  
✅ Keyboard & accessibility support  
✅ Responsive design  
✅ Easy to use & customize  

**Use it everywhere you need confirmation!**

---

**Last updated:** 2026-12-01 22:19:11  
**Status:** ✅ PRODUCTION READY
