import type { ShowroomResponse, ShowroomDetailResponse, AdminShowroom } from './types'

// Chuyển đổi từ ShowroomResponse (backend list) sang AdminShowroom (UI)
export function transformShowroomResponse(data: ShowroomResponse[]): AdminShowroom[] {
  return data.map((item) => {
    // Format giờ mở/đóng cửa từ Time SQL (HH:mm:ss) sang dạng hiển thị
    const formatTime = (time: string | null) => {
      if (!time) return ''
      // Time từ DB có thể là "09:00:00" hoặc "09:00"
      return time.substring(0, 5) // Lấy HH:mm
    }

    const gioMoCua = formatTime(item.gioMoCua)
    const gioDongCua = formatTime(item.gioDongCua)
    
    return {
      code: item.maShowroom,
      name: item.tenShowroom,
      status: item.trangThai,
      address: item.diaChi,
      khuVuc: '', // Không có trong list API
      phone: item.soDienThoai || '',
      gioMoCua,
      gioDongCua,
      requests: 0, // Không có trong list API
      dealers: 0, // Không có trong list API
    }
  })
}

// Chuyển đổi từ ShowroomDetailResponse (backend detail) sang AdminShowroom (UI)
export function transformShowroomDetailResponse(data: ShowroomDetailResponse): AdminShowroom {
  return {
    code: data.maShowroom,
    name: data.tenShowroom,
    address: data.diaChi,
    khuVuc: data.khuVuc || '',
    phone: data.soDienThoai || '',
    status: data.trangThai,
    gioMoCua: data.gioMoCua || '',
    gioDongCua: data.gioDongCua || '',
    dealers: data.soDealers,
    requests: data.soYeuCau,
  }
}

export const EMPTY_SHOWROOM: AdminShowroom = {
  code: 'SR-NEW',
  name: '',
  address: '',
  khuVuc: '',
  phone: '',
  status: 'HOAT_DONG',
  gioMoCua: '',
  gioDongCua: '',
  requests: 0,
  dealers: 0,
}
