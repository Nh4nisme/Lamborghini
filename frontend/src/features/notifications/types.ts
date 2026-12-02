export type LoaiThongBao =
  | 'DANG_KY'
  | 'TRANG_THAI_LICH_HEN'
  | 'NHAC_LICH'
  | 'LICH_BI_TU_CHOI'
  | 'DIEU_CHUYEN'

export interface ThongBaoItem {
  maThongBao: number
  loai: LoaiThongBao
  noiDung: string
  daDoc: boolean
  ngayTao: string
  maLichHen: number | null
  maYeuCau: string | null
}

export interface ThongBaoSummary {
  danhSach: ThongBaoItem[]
  chuaDoc: number
}
