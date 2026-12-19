import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import { MarketplaceProvider } from './context/MarketplaceContext';
import { DemoNoticeBar } from './components/common/DemoNoticeBar';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { HomePage } from './pages/HomePage';
import { SellScrapPage } from './pages/SellScrapPage';
import { BuyerDiscoveryPage } from './pages/BuyerDiscoveryPage';
import { BuyerProfilePage } from './pages/BuyerProfilePage';
import { OfferComparisonPage } from './pages/OfferComparisonPage';
import { OrderManagementPage } from './pages/OrderManagementPage';
import { CustomerDashboardPage } from './pages/CustomerDashboardPage';
import { DealerDashboardPage } from './pages/DealerDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AuthPage } from './pages/AuthPage';

export function App() {
  return (
    <MarketplaceProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-[#F7F8F3] text-[#15231B]">
          <DemoNoticeBar />
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/sell" element={<SellScrapPage />} />
              <Route path="/buyers" element={<BuyerDiscoveryPage />} />
              <Route path="/buyers/:id" element={<BuyerProfilePage />} />
              <Route path="/offers" element={<OfferComparisonPage />} />
              <Route path="/orders" element={<OrderManagementPage />} />
              <Route path="/dashboard" element={<CustomerDashboardPage />} />
              <Route path="/dealer" element={<DealerDashboardPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/auth/:mode" element={<AuthPage />} />
              <Route path="/auth" element={<Navigate to="/auth/login" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
          <MobileBottomNav />
        </div>
      </BrowserRouter>
    </MarketplaceProvider>
  );
}

export default App;
