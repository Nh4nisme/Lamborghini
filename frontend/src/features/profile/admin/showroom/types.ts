export type AdminShowroom = {
  code: string
  name: string
  city: string
  country: string
  address: string
  phone: string
  email: string
  hours: string
  status: string
  requests: number
  dealers: number
}

export type ShowroomResponse = {
  maShowroom: string
  trangThai: string
  tenShowroom: string
  diaChi: string
}
