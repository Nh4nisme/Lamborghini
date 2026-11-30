import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Navbar, Footer, Breadcrumb } from './components/layout'
import { ChatWindow } from './features/ai-assistant/components'
import { AuthProvider } from './contexts/AuthContext'
import HomePage from './pages/HomePage'
import ShowroomPage from './pages/ShowroomPage'
import ModelShowcasePage from './pages/ModelShowcasePage'
import ConfiguratorIntroPage from './pages/ConfiguratorIntroPage'
import ConfiguratorPage from './pages/ConfiguratorPage'
import ModelsPage from './pages/ModelsPage'
import AboutUsPage from "./pages/AboutUsPage.tsx";
import AboutBrandPage from "./pages/AboutBrandPage.tsx";
import ContactPage from "./pages/ContactPage.tsx";
import SearchPage from "./pages/SearchPage.tsx";
import NewsPage from "./pages/NewsPage.tsx";
import LoginPage from "./pages/LoginPage.tsx";
import RegisterPage from "./pages/RegisterPage.tsx";
import MySpaceLayout from "./pages/MySpaceLayout.tsx";
import {
    AppointmentPage,
    ProfilePage,
    SavedConfigurationsPage,
    ConfigurationExportPage,
    DealerAppointmentsPage,
    DealerAppointmentDetailPage,
    MyCustomerPage,
    DealerInformationPage,
    DealerAppointmentRefusePage,
    AdminModelsPage,
} from './pages/profile'

function AppContent() {
    const location = useLocation()
    const isConfigurator = location.pathname.startsWith('/configurator')
    const isMySpace = location.pathname.startsWith('/my-space')
    const isAuth = location.pathname === '/login' || location.pathname === '/register'

    if (isAuth) {
        return (
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
            </Routes>
        )
    }

    if (isConfigurator) {
        return (
            <Routes>
                <Route path="/configurator/:maXe/edit" element={<ConfiguratorPage />} />
                <Route path="/configurator/:maXe" element={<ConfiguratorIntroPage />} />
                <Route path="/configurator" element={<Navigate to="/configurator/1" replace />} />
            </Routes>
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
                        <Route path="configuration-export" element={<ConfigurationExportPage />} />
                        <Route path="information" element={<ProfilePage />} />
                        
                        {/* Dealer routes */}
                        <Route path="dealer/appointment" element={<DealerAppointmentsPage />} />
                        <Route path="dealer/appointment/:id" element={<DealerAppointmentDetailPage />} />
                        <Route path="dealer/appointment/:id/refuse" element={<DealerAppointmentRefusePage />} />
                        <Route path="dealer/my-customer" element={<MyCustomerPage />} />
                        <Route path="dealer/information" element={<DealerInformationPage />} />
                        
                        {/* Admin routes */}
                        <Route path="admin/models" element={<AdminModelsPage />} />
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
            <AppContent />
        </AuthProvider>
    )
}

export default App
