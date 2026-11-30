# Admin Models Feature

Feature quản lý danh mục xe dành cho Admin.

## 📁 Cấu trúc

```
features/profile/admin/models/
├── types.ts                              # TypeScript types & interfaces
├── data.ts                               # Mock data & constants
├── api.ts                                # API calls
├── hooks.ts                              # React Query hooks
├── index.ts                              # Barrel export
└── components/
    ├── AdminModelsHeader.tsx             # Page header
    ├── AdminModelsStatusBadge.tsx        # Status badge component
    ├── AdminModelsStatusTabs.tsx         # Tab filter (All/Visible/Draft)
    ├── AdminModelsTable.tsx              # Main table component
    ├── AdminModelsTableFooter.tsx        # Pagination footer
    ├── AdminModelsToolbar.tsx            # Search & action buttons
    └── index.ts                          # Component exports
```

## 🎯 Naming Convention

Tất cả components được prefix với `AdminModels` để:
- Tránh conflict với components khác
- Dễ dàng identify nguồn gốc component
- Consistent với pattern của dự án (VD: `DealerCustomer...`, `UserAccount...`)

## 🔧 Usage

```tsx
import { 
    AdminModelsHeader,
    AdminModelsTable,
    useAdminModels,
    type AdminModel 
} from '@/features/profile/admin/models'

function AdminPage() {
    const { data: models } = useAdminModels()
    
    return (
        <>
            <AdminModelsHeader />
            <AdminModelsTable models={models} />
        </>
    )
}
```

## 📋 Components

### AdminModelsHeader
Header của trang với breadcrumb và title.

### AdminModelsToolbar
Search bar và action buttons (Tùy chọn cấu hình, Thêm xe).

### AdminModelsStatusTabs
Tab filter: All / Đang hiển thị / Bản nháp với counts.

### AdminModelsTable
Table hiển thị danh sách xe với các cột:
- Mẫu xe / Dòng xe (name + code)
- Động cơ
- Phiên bản
- Trạng thái (badge)
- Thao tác (Chi tiết, Xóa)

### AdminModelsTableFooter
Pagination với:
- Text hiển thị range (1-5 / 10)
- Previous/Next buttons
- Page number buttons

### AdminModelsStatusBadge
Badge hiển thị trạng thái:
- ✓ Hiển thị (green)
- ⚠ Bản nháp (yellow)

## 🔌 API Integration

```typescript
// Get all models
const { data } = useAdminModels()

// Get by status
const { data } = useAdminModelsByStatus('visible')

// Search
const { data } = useSearchAdminModels('revuelto')

// Delete
const { mutate } = useDeleteAdminModel()
mutate(modelId)

// Create
const { mutate } = useCreateAdminModel()
mutate(newModelData)

// Update
const { mutate } = useUpdateAdminModel()
mutate({ maDongXe: '1', data: updates })
```

## 📊 Types

```typescript
type ModelStatus = 'visible' | 'draft'
type TabKey = 'all' | 'visible' | 'draft'

interface AdminModel {
    id: string
    code: string          // MD-001
    name: string          // REVUELTO
    engine: string        // V12 HPEV
    version: string       // MY2026
    status: ModelStatus
}
```

## 🎨 Design System

Tuân theo Lamborghini design system:
- **Fonts**: Barlow (headings), Barlow Text (body)
- **Colors**: 
  - `lambo-primary`: Yellow (#FFC402)
  - `lambo-secondary`: White
  - `lambo-bold-black`: Background (#0A0A0A)
  - `lambo-tertiary`: Dark gray
- **Spacing**: Consistent với Tailwind scale
- **Transitions**: hover/active states

## ✅ To-Do

- [ ] Connect real API endpoints
- [ ] Implement modal for "Chi tiết"
- [ ] Implement modal for "Thêm xe"
- [ ] Add loading states
- [ ] Add error handling
- [ ] Add optimistic updates
- [ ] Add toast notifications
- [ ] Implement "Tùy chọn cấu hình" functionality
