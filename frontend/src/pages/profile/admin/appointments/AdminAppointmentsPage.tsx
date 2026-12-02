import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ScrollToTop } from '../../../../components/feedback'
import {
    PAGE_SIZE,
    SHOWROOM_OPTIONS,
    type Appointment,
    type AppointmentTabKey,
    AdminAppointmentsHeader,
    AdminAppointmentsToolbar,
    AdminAppointmentsTabs,
    AdminAppointmentsTable,
    AdminAppointmentsTableFooter,
    AssignDealerDialog,
    useAdminAppointments,
} from '../../../../features/profile/admin/appointments'
import { useAuth } from '../../../../contexts/AuthContext'

export default function AdminAppointmentsPage() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const isSuperAdmin = user?.vaiTro === 'SUPER_ADMIN'
    
    const [query, setQuery] = useState('')
    const [tab, setTab] = useState<AppointmentTabKey>('all')
    const [showroom, setShowroom] = useState('all')
    const [page, setPage] = useState(0) // Spring pagination bắt đầu từ 0
    const [assigning, setAssigning] = useState<Appointment | null>(null)

    // UC035: Fetch toàn bộ data từ API để đếm đúng tổng trên từng tab và phân trang client-side
    const { data: pageData, isLoading, isError, error } = useAdminAppointments(0, 1000)

    const appointments = useMemo(() => pageData?.content || [], [pageData])

    // Filter client-side cho tab và showroom
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        return appointments.filter((a) => {
            // Filter theo query
            const matchesQuery =
                !q ||
                [a.code, a.subject, a.customer, a.model].some((v) => v.toLowerCase().includes(q))

            // Filter theo tab
            const matchesTab =
                tab === 'all' ||
                (tab === 'unassigned' && a.status === 'unassigned') ||
                (tab === 'pending' && a.status === 'pending')

            // Filter theo showroom
            const matchesShowroom = showroom === 'all' || a.showroom === showroom

            return matchesQuery && matchesTab && matchesShowroom
        })
    }, [appointments, query, tab, showroom])

    // Counts cho tabs
    const counts = useMemo(
        () => ({
            all: appointments.filter((a) => showroom === 'all' || a.showroom === showroom).length,
            unassigned: appointments.filter((a) => a.status === 'unassigned' && (showroom === 'all' || a.showroom === showroom)).length,
            pending: appointments.filter((a) => a.status === 'pending' && (showroom === 'all' || a.showroom === showroom)).length,
        }),
        [appointments, showroom],
    )

    const handleSelect = (appointment: Appointment) => {
        // SUPER_ADMIN: chỉ xem, không phân công
        if (isSuperAdmin) {
            navigate(`/my-space/admin/appointments/${appointment.id}`)
        } else {
            // ADMIN_QUAN_LY_SHOWROOM: có thể phân công
            if (appointment.status === 'unassigned') {
                setAssigning(appointment)
            } else {
                navigate(`/my-space/admin/appointments/${appointment.id}`)
            }
        }
    }

    const displayTotal = filtered.length
    const totalPages = Math.max(1, Math.ceil(displayTotal / PAGE_SIZE))
    const clientStart = page * PAGE_SIZE
    const pageItems = filtered.slice(clientStart, clientStart + PAGE_SIZE)
    const from = displayTotal ? clientStart + 1 : 0
    const to = Math.min((page + 1) * PAGE_SIZE, displayTotal)

    return (
        <>
            <ScrollToTop />
            <div className="min-h-screen bg-lambo-bold-black px-4 py-8 md:px-8">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-12">
                    <AdminAppointmentsHeader />

                    {/* Role indicator */}
                    {isSuperAdmin && (
                        <div className="rounded border border-lambo-primary/30 bg-lambo-primary/5 px-4 py-3">
                            <p className="text-sm text-gray-300">
                                <span className="text-lambo-primary font-semibold">Super Admin:</span> Bạn chỉ có thể xem chi tiết lịch hẹn, không thể phân công Dealer.
                            </p>
                        </div>
                    )}

                    <AdminAppointmentsToolbar
                        query={query}
                        onQueryChange={(v) => {
                            setQuery(v)
                            setPage(0)
                        }}
                        showroom={showroom}
                        onShowroomChange={(v) => {
                            setShowroom(v)
                            setPage(0)
                        }}
                        showroomOptions={SHOWROOM_OPTIONS}
                    />

                    <AdminAppointmentsTabs
                        active={tab}
                        onChange={(t) => {
                            setTab(t)
                            setPage(0)
                        }}
                        counts={counts}
                    />

                    {/* Loading State */}
                    {isLoading && (
                        <div className="flex items-center justify-center py-20">
                            <div className="h-12 w-12 animate-spin rounded-full border-4 border-lambo-primary border-t-transparent"></div>
                        </div>
                    )}

                    {/* Error State */}
                    {isError && (
                        <div className="rounded border border-red-500 bg-red-500/10 px-6 py-4 text-center">
                            <p className="font-semibold text-red-500">Lỗi khi tải dữ liệu</p>
                            <p className="mt-2 text-sm text-red-400">{error?.message || 'Vui lòng thử lại sau'}</p>
                        </div>
                    )}

                    {/* Table */}
                    {!isLoading && !isError && (
                        <>
                            <AdminAppointmentsTable 
                                appointments={pageItems} 
                                onSelect={handleSelect}
                                viewOnly={isSuperAdmin}
                            />

                            <AdminAppointmentsTableFooter
                                page={page + 1} // UI hiển thị từ 1
                                pageCount={totalPages}
                                from={from}
                                to={to}
                                total={displayTotal}
                                onPageChange={(p) => setPage(p - 1)} // Convert về 0-indexed
                            />
                        </>
                    )}

                    {/* Assign Dialog - chỉ cho ADMIN_QUAN_LY_SHOWROOM */}
                    {!isSuperAdmin && (
                        <AssignDealerDialog appointment={assigning} onClose={() => setAssigning(null)} />
                    )}

                    <footer className="mt-5 flex flex-wrap justify-between gap-3 text-xs">
                        <span className="font-semibold tracking-[0.08em] text-lambo-primary">AUTOMOBILI LAMBORGHINI</span>
                        <span className="text-lambo-hover">VIỆT NAM / VI &nbsp; • &nbsp; Dữ liệu minh họa</span>
                    </footer>
                </div>
            </div>
        </>
    )
}
