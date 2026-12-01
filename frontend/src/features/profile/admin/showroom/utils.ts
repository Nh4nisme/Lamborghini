import type { ShowroomResponse, AdminShowroom } from './types.ts'

// Chuyển đổi từ ShowroomResponse (backend) sang AdminShowroom (UI)
export function transformShowroomResponse(data: ShowroomResponse[]): AdminShowroom[] {
  return data.map((item) => ({
    code: item.maShowroom,
    name: item.tenShowroom,
    status: item.trangThai,
    address: item.diaChi,
    // Các trường sau chưa có từ backend, sẽ dùng giá trị mặc định
    city: extractCity(item.diaChi),
    country: 'Việt Nam',
    phone: '',
    email: '',
    hours: '',
    requests: 0,
    dealers: 0,
  }))
}

// Trích xuất thành phố từ địa chỉ (tạm thời)
function extractCity(address: string): string {
  if (address.includes('Hồ Chí Minh') || address.includes('HCM') || address.includes('Sài Gòn')) {
    return 'Hồ Chí Minh'
  }
  if (address.includes('Hà Nội') || address.includes('Hanoi')) {
    return 'Hà Nội'
  }
  if (address.includes('Đà Nẵng') || address.includes('Da Nang')) {
    return 'Đà Nẵng'
  }
  return 'Hồ Chí Minh' // Mặc định
}

export const EMPTY_SHOWROOM: AdminShowroom = {
  code: 'SR-NEW',
  name: '',
  city: 'Hồ Chí Minh',
  country: 'Việt Nam',
  address: '',
  phone: '',
  email: '',
  hours: '',
  status: 'Đang hoạt động',
  requests: 0,
  dealers: 0,
}
