export type AdminShowroom = {
  code: string
  name: string
  address: string
  khuVuc: string
  phone: string
  status: string
  gioMoCua?: string
  gioDongCua?: string
  dealers: number
  requests: number
}

export type ShowroomDetailResponse = {
  maShowroom: string
  tenShowroom: string
  diaChi: string
  khuVuc: string
  soDienThoai: string | null
  gioMoCua: string | null
  gioDongCua: string | null
  trangThai: string
  soDealers: number
  soYeuCau: number
}

export type ShowroomResponse = {
  maShowroom: string
  trangThai: string
  tenShowroom: string
  diaChi: string
  soDienThoai: string | null
  gioMoCua: string | null
  gioDongCua: string | null
}

export type CapNhatShowroomRequest = {
  tenShowroom: string
  diaChi: string
  khuVuc?: string | null
  soDienThoai?: string | null
  gioMoCua?: string | null
  gioDongCua?: string | null
  trangThai: string
}
