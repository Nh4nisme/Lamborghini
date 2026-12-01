// Link tới form đặt lịch hẹn (/contact#enquiry) kèm dữ liệu chọn sẵn
export function buildEnquiryLink(params: { model?: number; xe?: number; code?: string | null; showroom?: number }) {
    const search = new URLSearchParams()
    if (params.model) search.set('model', String(params.model))
    if (params.xe) search.set('xe', String(params.xe))
    if (params.code) search.set('code', params.code)
    if (params.showroom) search.set('showroom', String(params.showroom))
    const query = search.toString()
    return `/contact${query ? `?${query}` : ''}#enquiry`
}
