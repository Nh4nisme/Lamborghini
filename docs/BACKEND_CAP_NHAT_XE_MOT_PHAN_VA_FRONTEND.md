# Backend: Cập Nhật Xe Một Phần (Partial Update) & Tích Hợp Frontend

## 📋 Tổng Quan

Tài liệu này hướng dẫn triển khai chức năng **cập nhật xe một phần (partial update)** cho admin, cho phép cập nhật chỉ một số field cụ thể mà không cần gửi toàn bộ dữ liệu.

---

## 🎯 Use Cases

### Kịch bản 1: Toggle Trạng Thái
Admin muốn chuyển xe từ "Bản nháp" sang "Hiển thị" mà không cần nhập lại tất cả thông tin.

```json
PATCH /api/admin/xe/5
{
    "trangThai": "HIEN_THI"
}
```

### Kịch bản 2: Cập Nhật Giá
Admin muốn điều chỉnh giá xe mà không động đến các thông tin khác.

```json
PATCH /api/admin/xe/5
{
    "giaKhoiDiem": 8000000000
}
```

### Kịch bản 3: Cập Nhật Nhiều Field
Admin muốn update một số field cùng lúc.

```json
PATCH /api/admin/xe/5
{
    "giaKhoiDiem": 8000000000,
    "tocDoToiDa": 330,
    "trangThai": "HIEN_THI"
}
```

---

## 🏗️ Backend Implementation

### Bước 1: Tạo DTO Request cho Partial Update

**File**: `backend/src/main/java/com/lamborghini/dto/admin/xe/request/CapNhatXeMotPhanRequest.java`

```java
package com.lamborghini.dto.admin.xe.request;

import com.lamborghini.enums.TrangThaiXe;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import java.math.BigInteger;

/**
 * DTO cho partial update xe
 * TẤT CẢ các field đều OPTIONAL
 * Chỉ update field nào được gửi lên (không null)
 */
public record CapNhatXeMotPhanRequest(
        
        @Size(max = 100, message = "Tên phiên bản không được vượt quá 100 ký tự")
        String tenPhienBan,
        
        @Min(value = 0, message = "Giá khởi điểm phải lớn hơn hoặc bằng 0")
        BigInteger giaKhoiDiem,
        
        @Size(max = 100, message = "Thông tin động cơ không được vượt quá 100 ký tự")
        String dongCo,
        
        @Min(value = 0, message = "Công suất phải lớn hơn hoặc bằng 0")
        Integer congSuat,
        
        @Min(value = 0, message = "Tốc độ tối đa phải lớn hơn hoặc bằng 0")
        Integer tocDoToiDa,
        
        @Size(max = 500, message = "URL hình ảnh không được vượt quá 500 ký tự")
        String hinhAnh,
        
        @Size(max = 2000, message = "Mô tả không được vượt quá 2000 ký tự")
        String moTa,
        
        TrangThaiXe trangThai,
        
        @Min(value = 1, message = "Mã dòng xe không hợp lệ")
        Integer maDongXe,
        
        @Min(value = 0, message = "Gia tốc phải lớn hơn hoặc bằng 0")
        Integer giaToc,
        
        @Min(value = 0, message = "Tốc độ động cơ phải lớn hơn hoặc bằng 0")
        Integer tocDoDongCo,
        
        @Min(value = 0, message = "Phân khối phải lớn hơn hoặc bằng 0")
        Integer phanKhoi
) {
    /**
     * Kiểm tra xem có field nào được cung cấp không
     */
    public boolean hasAnyField() {
        return tenPhienBan != null ||
               giaKhoiDiem != null ||
               dongCo != null ||
               congSuat != null ||
               tocDoToiDa != null ||
               hinhAnh != null ||
               moTa != null ||
               trangThai != null ||
               maDongXe != null ||
               giaToc != null ||
               tocDoDongCo != null ||
               phanKhoi != null;
    }
}
```

**Lưu ý quan trọng**:
- ❌ KHÔNG có `@NotNull`, `@NotBlank` → Tất cả field đều optional
- ✅ Vẫn có validation cho format/range khi field được cung cấp
- ✅ Method `hasAnyField()` để check xem có data nào được gửi lên không

---

### Bước 2: Thêm Service Method

**File**: `backend/src/main/java/com/lamborghini/service/ModelService.java`

```java
package com.lamborghini.service;

import com.lamborghini.dto.admin.xe.request.CapNhatXeMotPhanRequest;
import com.lamborghini.dto.admin.xe.response.XeResponse;
import com.lamborghini.entity.DongXe;
import com.lamborghini.entity.Xe;
import com.lamborghini.exception.BadRequestException;
import com.lamborghini.exception.NotFoundException;
import com.lamborghini.repository.DongXeRepository;
import com.lamborghini.repository.XeRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ModelService {

    private final DongXeRepository dongXeRepository;
    private final XeRepository xeRepository;

    /**
     * Cập nhật xe một phần (partial update)
     * Chỉ update các field được cung cấp trong request
     * 
     * @param maXe ID của xe cần cập nhật
     * @param request CapNhatXeMotPhanRequest với các field optional
     * @return XeResponse thông tin xe sau khi cập nhật
     * @throws NotFoundException nếu không tìm thấy xe hoặc dòng xe
     * @throws BadRequestException nếu không có field nào để update
     */
    @Transactional
    public XeResponse capNhatXeMotPhan(Integer maXe, CapNhatXeMotPhanRequest request) {
        
        // Validate: Phải có ít nhất 1 field để update
        if (!request.hasAnyField()) {
            throw new BadRequestException("Không có thông tin nào để cập nhật");
        }
        
        // Tìm xe theo ID
        Xe xe = xeRepository.findById(maXe)
                .orElseThrow(() -> new NotFoundException(
                    "Không tìm thấy xe với mã: " + maXe
                ));
        
        // Lưu giá trị cũ để log (optional)
        logUpdateChanges(xe, request);
        
        // Cập nhật từng field nếu không null
        updateFieldIfPresent(xe, request);
        
        // Lưu vào database
        Xe updatedXe = xeRepository.save(xe);
        
        // Chuyển đổi sang Response DTO
        return mapToXeResponse(updatedXe);
    }
    
    /**
     * Helper: Cập nhật các field nếu có trong request
     */
    private void updateFieldIfPresent(Xe xe, CapNhatXeMotPhanRequest request) {
        
        // Cập nhật thông tin cơ bản
        if (request.tenPhienBan() != null && !request.tenPhienBan().isBlank()) {
            xe.setTenPhienBan(request.tenPhienBan());
        }
        
        if (request.giaKhoiDiem() != null) {
            xe.setGiaKhoiDiem(request.giaKhoiDiem());
        }
        
        if (request.dongCo() != null && !request.dongCo().isBlank()) {
            xe.setDongCo(request.dongCo());
        }
        
        if (request.congSuat() != null) {
            xe.setCongSuat(request.congSuat());
        }
        
        if (request.tocDoToiDa() != null) {
            xe.setTocDoToiDa(request.tocDoToiDa());
        }
        
        if (request.hinhAnh() != null) {
            xe.setHinhAnh(request.hinhAnh());
        }
        
        if (request.moTa() != null) {
            xe.setMoTa(request.moTa());
        }
        
        if (request.trangThai() != null) {
            // Có thể thêm business logic ở đây
            validateStatusChange(xe, request.trangThai());
            xe.setTrangThai(request.trangThai());
        }
        
        // Cập nhật dòng xe nếu có thay đổi
        if (request.maDongXe() != null) {
            DongXe dongXe = dongXeRepository.findById(request.maDongXe())
                    .orElseThrow(() -> new NotFoundException(
                        "Không tìm thấy dòng xe với mã: " + request.maDongXe()
                    ));
            xe.setDongXe(dongXe);
        }
        
        // Cập nhật các thông số kỹ thuật
        if (request.giaToc() != null) {
            xe.setGiaToc(request.giaToc());
        }
        
        if (request.tocDoDongCo() != null) {
            xe.setTocDoDongCo(request.tocDoDongCo());
        }
        
        if (request.phanKhoi() != null) {
            xe.setPhanKhoi(request.phanKhoi());
        }
    }
    
    /**
     * Helper: Validate business rules khi thay đổi trạng thái
     */
    private void validateStatusChange(Xe xe, TrangThaiXe newStatus) {
        // Ví dụ: Không cho chuyển từ HIEN_THI sang BAN_NHAP nếu có lịch hẹn
        if (xe.getTrangThai() == TrangThaiXe.HIEN_THI 
            && newStatus == TrangThaiXe.BAN_NHAP) {
            
            boolean hasActiveAppointments = xe.getDanhSachLichHen().stream()
                    .anyMatch(lh -> lh.getTrangThai() == TrangThaiLichHen.CHO_XAC_NHAN 
                                 || lh.getTrangThai() == TrangThaiLichHen.DA_XAC_NHAN);
            
            if (hasActiveAppointments) {
                throw new BadRequestException(
                    "Không thể chuyển xe sang bản nháp khi còn lịch hẹn đang chờ xử lý"
                );
            }
        }
    }
    
    /**
     * Helper: Log các thay đổi (optional, for audit)
     */
    private void logUpdateChanges(Xe xe, CapNhatXeMotPhanRequest request) {
        // Log to database or logging service
        // Ví dụ:
        if (request.trangThai() != null && !request.trangThai().equals(xe.getTrangThai())) {
            logger.info("Xe {} thay đổi trạng thái: {} -> {}", 
                xe.getMaXe(), xe.getTrangThai(), request.trangThai());
        }
        
        if (request.giaKhoiDiem() != null && !request.giaKhoiDiem().equals(xe.getGiaKhoiDiem())) {
            logger.info("Xe {} thay đổi giá: {} -> {}", 
                xe.getMaXe(), xe.getGiaKhoiDiem(), request.giaKhoiDiem());
        }
    }
    
    /**
     * Helper: Convert Entity sang Response DTO
     */
    private XeResponse mapToXeResponse(Xe xe) {
        return new XeResponse(
                xe.getMaXe(),
                xe.getTenPhienBan(),
                xe.getGiaKhoiDiem(),
                xe.getDongCo(),
                xe.getCongSuat(),
                xe.getTocDoToiDa(),
                xe.getHinhAnh(),
                xe.getMoTa(),
                xe.getTrangThai(),
                xe.getDongXe().getMaDongXe(),
                xe.getDongXe().getTenDongXe(),
                xe.getGiaToc(),
                xe.getTocDoDongCo(),
                xe.getPhanKhoi()
        );
    }
}
```

**Điểm chính**:
- ✅ Validate có ít nhất 1 field để update
- ✅ Chỉ update field nào có giá trị (không null)
- ✅ Validate business rules (ví dụ: status change)
- ✅ Logging changes cho audit trail
- ✅ Clear separation of concerns

---

### Bước 3: Thêm Endpoint vào Controller

**File**: `backend/src/main/java/com/lamborghini/controller/AdminController.java`

```java
package com.lamborghini.controller;

import com.lamborghini.dto.admin.xe.request.CapNhatXeMotPhanRequest;
import com.lamborghini.dto.admin.xe.request.CapNhatXeRequest;
import com.lamborghini.dto.admin.xe.response.XeResponse;
import com.lamborghini.service.ModelService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final ModelService modelService;

    /**
     * Cập nhật toàn bộ thông tin xe (full update)
     * PUT /api/admin/xe/{maXe}
     */
    @PutMapping("/xe/{maXe}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<XeResponse> capNhatXe(
            @PathVariable Integer maXe,
            @Valid @RequestBody CapNhatXeRequest request
    ) {
        XeResponse response = modelService.capNhatXe(maXe, request);
        return ResponseEntity.ok(response);
    }
    
    /**
     * Cập nhật một phần thông tin xe (partial update)
     * PATCH /api/admin/xe/{maXe}
     * 
     * Chỉ cần gửi các field muốn thay đổi
     * 
     * @param maXe ID của xe cần cập nhật
     * @param request CapNhatXeMotPhanRequest với các field optional
     * @return XeResponse thông tin xe sau khi cập nhật
     */
    @PatchMapping("/xe/{maXe}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<XeResponse> capNhatXeMotPhan(
            @PathVariable Integer maXe,
            @Valid @RequestBody CapNhatXeMotPhanRequest request
    ) {
        XeResponse response = modelService.capNhatXeMotPhan(maXe, request);
        return ResponseEntity.ok(response);
    }
}
```

**Phân biệt PUT vs PATCH**:
- **PUT** (`/api/admin/xe/{maXe}`): Full update, yêu cầu tất cả field
- **PATCH** (`/api/admin/xe/{maXe}`): Partial update, chỉ gửi field muốn thay đổi

---

## 🧪 Testing Backend

### Test Case 1: Toggle Trạng Thái

**Request**:
```http
PATCH /api/admin/xe/5
Content-Type: application/json
Authorization: Bearer <admin_token>

{
    "trangThai": "HIEN_THI"
}
```

**Response** (200 OK):
```json
{
    "maXe": 5,
    "tenPhienBan": "Huracán Tecnica",
    "giaKhoiDiem": 7500000000,
    "dongCo": "V10 5.2L",
    "congSuat": 640,
    "tocDoToiDa": 325,
    "hinhAnh": "/images/huracan-tecnica.jpg",
    "moTa": "...",
    "trangThai": "HIEN_THI",
    "maDongXe": 2,
    "tenDongXe": "Huracán",
    "giaToc": 29,
    "tocDoDongCo": 8500,
    "phanKhoi": 5204
}
```

### Test Case 2: Cập Nhật Giá

**Request**:
```http
PATCH /api/admin/xe/5
Content-Type: application/json

{
    "giaKhoiDiem": 8000000000
}
```

**Response** (200 OK):
```json
{
    "maXe": 5,
    "giaKhoiDiem": 8000000000,
    "..."
}
```

### Test Case 3: Cập Nhật Nhiều Field

**Request**:
```http
PATCH /api/admin/xe/5
Content-Type: application/json

{
    "giaKhoiDiem": 8000000000,
    "tocDoToiDa": 330,
    "congSuat": 650,
    "trangThai": "HIEN_THI"
}
```

### Test Case 4: Empty Request (Error)

**Request**:
```http
PATCH /api/admin/xe/5
Content-Type: application/json

{}
```

**Response** (400 Bad Request):
```json
{
    "message": "Không có thông tin nào để cập nhật",
    "timestamp": "2026-11-30T11:35:00",
    "status": 400
}
```

### Test Case 5: Validation Error

**Request**:
```http
PATCH /api/admin/xe/5
Content-Type: application/json

{
    "giaKhoiDiem": -1000,
    "congSuat": -500
}
```

**Response** (400 Bad Request):
```json
{
    "giaKhoiDiem": "Giá khởi điểm phải lớn hơn hoặc bằng 0",
    "congSuat": "Công suất phải lớn hơn hoặc bằng 0"
}
```

### Test Case 6: Business Rule Violation

**Request**: Chuyển xe có lịch hẹn sang bản nháp
```http
PATCH /api/admin/xe/5
Content-Type: application/json

{
    "trangThai": "BAN_NHAP"
}
```

**Response** (400 Bad Request):
```json
{
    "message": "Không thể chuyển xe sang bản nháp khi còn lịch hẹn đang chờ xử lý",
    "timestamp": "2026-11-30T11:35:00",
    "status": 400
}
```

---

## 🎨 Frontend Integration

### Bước 1: Cập Nhật API Client

**File**: `frontend/src/features/profile/admin/models/api.ts`

```typescript
import { http } from '../../../../api/http'
import type { AdminModel } from './types'

function getAuthHeaders(): HeadersInit {
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null
    return token ? { Authorization: `Bearer ${token}` } : {}
}

export const adminModelsApi = {
    // ... các method hiện có ...

    /**
     * Cập nhật xe một phần (partial update)
     * Chỉ gửi các field cần thay đổi
     */
    patchModel: async (maXe: string, data: Partial<AdminModel>): Promise<AdminModel> => {
        const response = await http.patch(`/api/admin/xe/${maXe}`, {
            body: JSON.stringify(data),
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders(),
            },
        })
        return response.json()
    },
}
```

### Bước 2: Cập Nhật Hook

**File**: `frontend/src/features/profile/admin/models/hooks.ts`

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { adminModelsApi } from './api'
import type { AdminModel } from './types'

/**
 * Hook cập nhật xe một phần (partial update)
 * Chỉ update các field được cung cấp
 */
export const usePatchAdminModel = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ maXe, data }: { maXe: string; data: Partial<AdminModel> }) =>
            adminModelsApi.patchModel(maXe, data),
        onSuccess: (updatedModel) => {
            // Optimistic update: Cập nhật cache ngay lập tức
            queryClient.setQueryData(
                ['admin', 'models'],
                (oldData: AdminModel[] | undefined) => {
                    if (!oldData) return oldData
                    return oldData.map((model) =>
                        model.id === updatedModel.id ? updatedModel : model
                    )
                }
            )
            
            // Invalidate để refetch (backup)
            queryClient.invalidateQueries({ queryKey: ['admin', 'models'] })
        },
    })
}

/**
 * Hook toggle trạng thái xe
 * Shorthand cho use case phổ biến nhất
 */
export const useToggleModelStatus = () => {
    const patchMutation = usePatchAdminModel()

    return {
        toggleStatus: (maXe: string, currentStatus: 'visible' | 'draft') => {
            const newStatus = currentStatus === 'visible' ? 'draft' : 'visible'
            return patchMutation.mutate({
                maXe,
                data: { status: newStatus },
            })
        },
        isLoading: patchMutation.isPending,
        error: patchMutation.error,
    }
}
```

### Bước 3: Tạo Component Toggle Status

**File**: `frontend/src/features/profile/admin/models/components/AdminModelsQuickActions.tsx`

```typescript
import { useState } from 'react'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { useToggleModelStatus } from '../hooks'
import type { AdminModel } from '../types'

interface AdminModelsQuickActionsProps {
    model: AdminModel
}

export function AdminModelsQuickActions({ model }: AdminModelsQuickActionsProps) {
    const { toggleStatus, isLoading, error } = useToggleModelStatus()
    const [showSuccess, setShowSuccess] = useState(false)

    const handleToggle = async () => {
        try {
            await toggleStatus(model.id, model.status)
            setShowSuccess(true)
            setTimeout(() => setShowSuccess(false), 2000)
        } catch (err) {
            console.error('Toggle status failed:', err)
        }
    }

    const isVisible = model.status === 'visible'

    return (
        <div className="flex items-center gap-2">
            <button
                onClick={handleToggle}
                disabled={isLoading}
                className={`flex h-8 items-center gap-2 px-3 text-xs font-semibold uppercase tracking-wider transition-colors ${
                    isVisible
                        ? 'bg-green-600 hover:bg-green-700'
                        : 'bg-yellow-600 hover:bg-yellow-700'
                } text-white disabled:opacity-50`}
                title={isVisible ? 'Ẩn xe' : 'Hiển thị xe'}
            >
                {isLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : isVisible ? (
                    <Eye className="h-3.5 w-3.5" />
                ) : (
                    <EyeOff className="h-3.5 w-3.5" />
                )}
                {isVisible ? 'Ẩn' : 'Hiện'}
            </button>

            {showSuccess && (
                <span className="text-xs text-green-500">✓ Đã cập nhật</span>
            )}

            {error && (
                <span className="text-xs text-red-500" title={error.message}>
                    ✗ Lỗi
                </span>
            )}
        </div>
    )
}
```

### Bước 4: Tạo Component Quick Edit Price

**File**: `frontend/src/features/profile/admin/models/components/AdminModelsQuickEditPrice.tsx`

```typescript
import { useState } from 'react'
import { DollarSign, Check, X } from 'lucide-react'
import { usePatchAdminModel } from '../hooks'
import type { AdminModel } from '../types'

interface AdminModelsQuickEditPriceProps {
    model: AdminModel
}

export function AdminModelsQuickEditPrice({ model }: AdminModelsQuickEditPriceProps) {
    const [isEditing, setIsEditing] = useState(false)
    const [price, setPrice] = useState(model.giaKhoiDiem?.toString() || '')
    const { mutate, isPending } = usePatchAdminModel()

    const handleSave = () => {
        const newPrice = parseInt(price)
        if (isNaN(newPrice) || newPrice < 0) {
            alert('Giá không hợp lệ')
            return
        }

        mutate(
            {
                maXe: model.id,
                data: { giaKhoiDiem: newPrice },
            },
            {
                onSuccess: () => {
                    setIsEditing(false)
                },
            }
        )
    }

    const handleCancel = () => {
        setPrice(model.giaKhoiDiem?.toString() || '')
        setIsEditing(false)
    }

    if (!isEditing) {
        return (
            <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-1 text-sm text-lambo-secondary hover:text-lambo-primary transition-colors"
            >
                <DollarSign className="h-4 w-4" />
                {model.giaKhoiDiem?.toLocaleString('vi-VN')} VNĐ
            </button>
        )
    }

    return (
        <div className="flex items-center gap-2">
            <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-32 bg-lambo-tertiary border border-lambo-primary px-2 py-1 text-sm text-lambo-secondary focus:outline-none focus:border-lambo-hover"
                disabled={isPending}
                autoFocus
            />
            <button
                onClick={handleSave}
                disabled={isPending}
                className="p-1 text-green-500 hover:text-green-400 disabled:opacity-50"
                title="Lưu"
            >
                <Check className="h-4 w-4" />
            </button>
            <button
                onClick={handleCancel}
                disabled={isPending}
                className="p-1 text-red-500 hover:text-red-400 disabled:opacity-50"
                title="Hủy"
            >
                <X className="h-4 w-4" />
            </button>
        </div>
    )
}
```

### Bước 5: Tích Hợp Vào Table

**File**: `frontend/src/features/profile/admin/models/components/AdminModelsTable.tsx`

```typescript
import type { AdminModel } from '../types'
import { AdminModelsStatusBadge } from './AdminModelsStatusBadge'
import { AdminModelsQuickActions } from './AdminModelsQuickActions'
import { AdminModelsQuickEditPrice } from './AdminModelsQuickEditPrice'

const GRID = 'grid grid-cols-[200px_140px_100px_140px_140px_1fr] gap-6 px-4'

function TableHeader() {
    const cols = ['Mẫu xe', 'Động cơ', 'Phiên bản', 'Giá', 'Trạng thái', 'Thao tác']
    return (
        <div className={`${GRID} h-12 items-center bg-lambo-tertiary font-barlow-text text-xs font-semibold uppercase tracking-wider text-lambo-primary`}>
            {cols.map((c) => (
                <span key={c}>{c}</span>
            ))}
        </div>
    )
}

interface ModelRowProps {
    model: AdminModel
    striped: boolean
    onDetail: (model: AdminModel) => void
    onDelete: (model: AdminModel) => void
}

function ModelRow({ model, striped, onDetail, onDelete }: ModelRowProps) {
    return (
        <div
            className={`${GRID} min-h-20 items-center border-t border-lambo-primary/60 py-3 font-barlow-text ${
                striped ? 'bg-lambo-tertiary' : 'bg-lambo-bold-black'
            }`}
        >
            <div>
                <p className="text-lg font-semibold uppercase text-lambo-secondary">{model.name}</p>
                <p className="mt-1 text-xs text-lambo-primary">{model.code}</p>
            </div>
            
            <span className="text-base text-lambo-secondary">{model.engine}</span>
            
            <span className="text-sm text-lambo-secondary">{model.version}</span>
            
            {/* Quick Edit Price */}
            <div>
                <AdminModelsQuickEditPrice model={model} />
            </div>
            
            {/* Status Badge + Quick Actions */}
            <div className="flex flex-col gap-2">
                <AdminModelsStatusBadge status={model.status} />
                <AdminModelsQuickActions model={model} />
            </div>
            
            {/* Action Buttons */}
            <div className="flex gap-3">
                <button
                    onClick={() => onDetail(model)}
                    className="h-10 w-[132px] bg-lambo-secondary text-sm font-bold uppercase tracking-wider text-lambo-bold-black transition-colors hover:bg-lambo-hover active:bg-lambo-pressed"
                >
                    Chi tiết
                </button>
                <button
                    onClick={() => onDelete(model)}
                    className="h-10 w-[88px] bg-lambo-secondary text-sm font-bold uppercase tracking-wider text-lambo-bold-black transition-colors hover:bg-lambo-hover active:bg-lambo-pressed"
                >
                    Xóa
                </button>
            </div>
        </div>
    )
}

interface AdminModelsTableProps {
    models: AdminModel[]
    onDetail: (model: AdminModel) => void
    onDelete: (model: AdminModel) => void
}

export function AdminModelsTable({ models, onDetail, onDelete }: AdminModelsTableProps) {
    return (
        <div className="overflow-x-auto border border-lambo-primary">
            <div className="min-w-[1024px]">
                <TableHeader />
                {models.length === 0 ? (
                    <div className="border-t border-lambo-primary/60 py-12 text-center font-barlow-text text-lambo-primary/70">
                        Không tìm thấy mẫu xe phù hợp.
                    </div>
                ) : (
                    models.map((m, i) => (
                        <ModelRow key={m.id} model={m} striped={i % 2 === 1} onDetail={onDetail} onDelete={onDelete} />
                    ))
                )}
            </div>
        </div>
    )
}
```

### Bước 6: Cập Nhật Component Exports

**File**: `frontend/src/features/profile/admin/models/components/index.ts`

```typescript
export { AdminModelsHeader } from './AdminModelsHeader'
export { AdminModelsStatusBadge } from './AdminModelsStatusBadge'
export { AdminModelsStatusTabs } from './AdminModelsStatusTabs'
export { AdminModelsTable } from './AdminModelsTable'
export { AdminModelsTableFooter } from './AdminModelsTableFooter'
export { AdminModelsToolbar } from './AdminModelsToolbar'
export { AdminModelsQuickActions } from './AdminModelsQuickActions'
export { AdminModelsQuickEditPrice } from './AdminModelsQuickEditPrice'
```

---

## 🎯 Use Cases Nâng Cao

### Use Case 1: Bulk Update (Multiple Models)

**Frontend Component**: `AdminModelsBulkActions.tsx`

```typescript
import { useState } from 'react'
import { usePatchAdminModel } from '../hooks'
import type { AdminModel } from '../types'

interface AdminModelsBulkActionsProps {
    selectedModels: AdminModel[]
    onComplete: () => void
}

export function AdminModelsBulkActions({ selectedModels, onComplete }: AdminModelsBulkActionsProps) {
    const { mutate } = usePatchAdminModel()
    const [isProcessing, setIsProcessing] = useState(false)

    const handleBulkStatusChange = async (newStatus: 'visible' | 'draft') => {
        setIsProcessing(true)

        const promises = selectedModels.map((model) =>
            mutate({ maXe: model.id, data: { status: newStatus } })
        )

        try {
            await Promise.all(promises)
            alert(`Đã cập nhật ${selectedModels.length} xe`)
            onComplete()
        } catch (error) {
            alert('Có lỗi xảy ra')
        } finally {
            setIsProcessing(false)
        }
    }

    return (
        <div className="flex gap-3">
            <button
                onClick={() => handleBulkStatusChange('visible')}
                disabled={isProcessing || selectedModels.length === 0}
                className="bg-green-600 px-4 py-2 text-sm text-white hover:bg-green-700 disabled:opacity-50"
            >
                Hiển thị ({selectedModels.length})
            </button>
            <button
                onClick={() => handleBulkStatusChange('draft')}
                disabled={isProcessing || selectedModels.length === 0}
                className="bg-yellow-600 px-4 py-2 text-sm text-white hover:bg-yellow-700 disabled:opacity-50"
            >
                Ẩn ({selectedModels.length})
            </button>
        </div>
    )
}
```

### Use Case 2: Inline Edit với Debounce

**Component**: `AdminModelsInlineEdit.tsx`

```typescript
import { useState, useEffect } from 'react'
import { usePatchAdminModel } from '../hooks'
import { useDebounce } from '../../../../hooks/useDebounce'

interface AdminModelsInlineEditProps {
    modelId: string
    field: keyof AdminModel
    value: string | number
}

export function AdminModelsInlineEdit({ modelId, field, value }: AdminModelsInlineEditProps) {
    const [localValue, setLocalValue] = useState(value)
    const debouncedValue = useDebounce(localValue, 500)
    const { mutate } = usePatchAdminModel()

    useEffect(() => {
        if (debouncedValue !== value) {
            mutate({
                maXe: modelId,
                data: { [field]: debouncedValue },
            })
        }
    }, [debouncedValue])

    return (
        <input
            value={localValue}
            onChange={(e) => setLocalValue(e.target.value)}
            className="w-full bg-transparent border-b border-lambo-primary/30 px-2 py-1 text-sm text-lambo-secondary focus:border-lambo-primary focus:outline-none"
        />
    )
}
```

---

## ✅ Checklist Triển Khai

### Backend
- [ ] Tạo `CapNhatXeMotPhanRequest` DTO
- [ ] Thêm method `capNhatXeMotPhan()` vào `ModelService`
- [ ] Thêm endpoint `PATCH /api/admin/xe/{maXe}` vào `AdminController`
- [ ] Thêm validation cho business rules
- [ ] Thêm logging cho audit trail
- [ ] Viết unit test cho service
- [ ] Viết integration test cho endpoint
- [ ] Test với Postman

### Frontend
- [ ] Cập nhật `api.ts` thêm method `patchModel()`
- [ ] Thêm hook `usePatchAdminModel()` vào `hooks.ts`
- [ ] Thêm hook `useToggleModelStatus()` (shorthand)
- [ ] Tạo component `AdminModelsQuickActions`
- [ ] Tạo component `AdminModelsQuickEditPrice`
- [ ] Tích hợp vào `AdminModelsTable`
- [ ] Cập nhật component exports
- [ ] Test UI interactions
- [ ] Test loading states
- [ ] Test error handling

### Advanced
- [ ] Implement bulk update
- [ ] Implement inline edit với debounce
- [ ] Add optimistic updates
- [ ] Add toast notifications
- [ ] Add undo/redo functionality
- [ ] Add audit log display

---

## 📚 Summary

### Lợi Ích của Partial Update

1. **Performance**: Chỉ gửi data cần thiết, giảm bandwidth
2. **UX**: Quick actions ngay trên table, không cần mở modal
3. **Flexibility**: Support nhiều use cases khác nhau
4. **Safety**: Validation riêng cho từng field
5. **Audit**: Dễ track changes vì biết chính xác field nào thay đổi

### Best Practices

1. **Validation**: Validate cả empty request và individual fields
2. **Business Rules**: Check rules trước khi update
3. **Logging**: Log tất cả changes cho audit
4. **Optimistic Updates**: Update UI ngay, refetch nếu fail
5. **Error Handling**: Clear error messages cho user
6. **Type Safety**: TypeScript types đầy đủ

---

**Tác giả**: Kiro AI  
**Ngày tạo**: 30/11/2026  
**Version**: 1.0
