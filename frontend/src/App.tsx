import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Navbar, Footer, Breadcrumb } from './components/layout'
import { AuthModal } from './components/auth/AuthModal'
import { ChatWindow } from './features/ai-assistant/components'
import { AuthProvider, useAuth, type AuthModalMode } from './contexts/AuthContext'
import { ToastProvider } from './contexts/ToastContext'
import { NotificationAutoToaster } from './features/notifications'
import HomePage from './pages/HomePage'
import ShowroomPage from './pages/ShowroomPage'
import ModelShowcasePage from './pages/ModelShowcasePage'
import ModelsPage from './pages/ModelsPage'
import AboutUsPage from "./pages/AboutUsPage.tsx";
import AboutBrandPage from "./pages/AboutBrandPage.tsx";
import ContactPage from "./pages/ContactPage.tsx";
import SearchPage from "./pages/SearchPage.tsx";
import NewsPage from "./pages/NewsPage.tsx";
import MySpaceLayout from "./pages/MySpaceLayout.tsx";
import {
    AppointmentPage,
    ProfilePage,
    SavedConfigurationsPage,
    DealerAppointmentsPage,
    DealerAppointmentDetailPage,
    MyCustomerPage,
    DealerInformationPage,
    DealerAppointmentRefusePage,
    AdminModelsPage,
    AdminOptionsPage,
    AdminCustomersPage,
    AdminCustomerDetailPage,
    AdminDealerDetailPage,
    AdminModelDetailPage,
    AdminAppointmentsPage,
    AdminAppointmentLookupPage,
    AdminAppointmentDetailPage,
    AdminShowroomPage,
    AdminShowroomDetailPage,
} from './pages/profile'
import AdminStatisticsPage from './pages/profile/admin/AdminStatisticsPage'

// The configurator pulls in three.js and the 3D studio; load it only when a configurator route opens.
const ConfiguratorIntroPage = lazy(() => import('./pages/ConfiguratorIntroPage'))
const ConfiguratorPage = lazy(() => import('./pages/ConfiguratorPage'))

function ConfiguratorFallback() {
    return (
        <div className="w-screen h-screen bg-[#101110] flex items-center justify-center">
            <span className="text-xs uppercase tracking-widest text-[#9ea39b]">Loading configurator...</span>
        </div>
    )
}

function AuthRouteFallback({ mode }: { mode: AuthModalMode }) {
    const { openAuthModal } = useAuth()
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()

    useEffect(() => {
        const redirect = searchParams.get('redirect')
        const safeRedirect = redirect && /^\/(?![/\\])/.test(redirect) ? redirect : undefined
        openAuthModal(mode, safeRedirect ? { redirectTo: safeRedirect } : {})
        navigate('/', { replace: true })
    }, [mode, navigate, openAuthModal, searchParams])

    return null
}

function AppContent() {
    const location = useLocation()
    const isConfigurator = location.pathname.startsWith('/configurator')
    const isMySpace = location.pathname.startsWith('/my-space')

    if (isConfigurator) {
        return (
            <Suspense fallback={<ConfiguratorFallback />}>
                <Routes>
                    <Route path="/configurator/:maXe/edit" element={<ConfiguratorPage />} />
                    <Route path="/configurator/:maXe" element={<ConfiguratorIntroPage />} />
                    {/* No car chosen yet: send the user to pick one instead of loading a default 3D model. */}
                    <Route path="/configurator" element={<Navigate to="/models" replace />} />
                </Routes>
            </Suspense>
        )
    }

    if (isMySpace) {
        return (
            <>
                <Navbar />
                <Routes>
                    <Route path="/my-space" element={<MySpaceLayout />}>
                        {/* Customer routes */}
                        <Route path="appointments" element={<AppointmentPage />} />
                        <Route path="saved-configurations" element={<SavedConfigurationsPage />} />
                        <Route path="information" element={<ProfilePage />} />
                        
                        {/* Dealer routes */}
                        <Route path="dealer/appointment" element={<DealerAppointmentsPage />} />
                        <Route path="dealer/appointment/:id" element={<DealerAppointmentDetailPage />} />
                        <Route path="dealer/appointment/:id/refuse" element={<DealerAppointmentRefusePage />} />
                        <Route path="dealer/my-customer" element={<MyCustomerPage />} />
                        <Route path="dealer/information" element={<DealerInformationPage />} />
                        
                        {/* Admin routes */}
                        <Route path="admin/models" element={<AdminModelsPage />} />
                        <Route path="admin/models/options" element={<AdminOptionsPage />} />
                        <Route path="admin/customers" element={<AdminCustomersPage />} />
                        <Route path="admin/customers/:id" element={<AdminCustomerDetailPage />} />
                        <Route path="admin/dealers/:id" element={<AdminDealerDetailPage />} />
                        <Route path="admin/models/:maXe" element={<AdminModelDetailPage />} />
                        <Route path="admin/appointments" element={<AdminAppointmentsPage />} />
                        <Route path="admin/appointments/lookup" element={<AdminAppointmentLookupPage />} />
                        <Route path="admin/appointments/:id" element={<AdminAppointmentDetailPage />} />
                        <Route path="admin/showrooms" element={<AdminShowroomPage />} />
                        <Route path="admin/showrooms/:code" element={<AdminShowroomDetailPage />} />
                        <Route path="admin/statistics" element={<AdminStatisticsPage />} />
                    </Route>
                </Routes>
            </>
        )
    }

    return (
        <div className="min-h-screen bg-lambo-bold-black text-[#e5e5e5]">
            <Navbar />
            <main className="pt-14">
                <Breadcrumb />
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/models/:id" element={<ModelShowcasePage />} />
                    <Route path="/models" element={<ModelsPage />} />
                    <Route path="/showroom" element={<ShowroomPage />} />
                    <Route path="/about-us" element={<AboutUsPage />} />
                    <Route path="/about-brand" element={<AboutBrandPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/search" element={<SearchPage />} />
                    <Route path="/news" element={<NewsPage />} />
                    <Route path="/news/:slug" element={<NewsPage />} />
                    <Route path="/newsroom" element={<NewsPage />} />
                    <Route path="/login" element={<AuthRouteFallback mode="login" />} />
                    <Route path="/register" element={<AuthRouteFallback mode="register" />} />
                </Routes>
            </main>
            <Footer />
            <ChatWindow />
        </div>
    )
}

function App() {
    return (
        <AuthProvider>
            <ToastProvider>
                <NotificationAutoToaster />
                <AppContent />
                <AuthModal />
            </ToastProvider>
        </AuthProvider>
    )
}

export default App
