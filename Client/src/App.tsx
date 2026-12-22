import React from 'react';
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import { MarketplaceProvider, useMarketplace } from './context/MarketplaceContext';
import { ScrollToTop } from './components/common/ScrollToTop';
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
import { AboutUsPage } from './pages/AboutUsPage';
import { ScrapRatesPage } from './pages/ScrapRatesPage';
import { BulkScrapPage } from './pages/BulkScrapPage';
import { DealerOnboardingPage } from './pages/DealerOnboardingPage';
import { ContactPage } from './pages/ContactPage';
import { HelpCentrePage } from './pages/HelpCentrePage';
import { SchedulePickupPage } from './pages/SchedulePickupPage';
import { LegalInfoPage } from './pages/LegalInfoPage';
import {
  CustomerOrdersPage,
  CustomerOrderDetailsPage,
  CustomerMessagesPage,
  CustomerNotificationsPage,
  CustomerEarningsPage,
  CustomerSavedDealersPage,
  CustomerProfilePage,
  CustomerSettingsPage,
  CustomerSupportPage,
} from './pages/CustomerPortalPages';
import {
  DealerIncomingRequestsPage,
  DealerSubmitOfferPage,
  DealerMyOffersPage,
  DealerPickupsPage,
  DealerPricingPage,
} from './pages/DealerOperationsPages';
import {
  DealerInventoryPage,
  DealerEarningsPage,
  DealerCustomersPage,
  DealerReviewsPage,
  DealerBusinessProfilePage,
  DealerSettingsPage,
} from './pages/DealerBusinessPages';
import {
  AdminUsersPage,
  AdminDealersPage,
  AdminOrdersPage,
  AdminCategoriesPage,
  AdminPricingPage,
  AdminTransactionsPage,
  AdminDisputesPage,
} from './pages/AdminManagementPages';
import {
  AdminReviewsPage,
  AdminContentPage,
  AdminAnalyticsPage,
  AdminNotificationsPage,
  AdminRolesPage,
  AdminSettingsPage,
} from './pages/AdminOperationsPages';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useMarketplace();
  if (!currentUser) {
    return <Navigate to="/auth/login" replace />;
  }
  return <>{children}</>;
};

export function App() {
  return (
    <MarketplaceProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col bg-[#F8FAF9] text-[#111827]">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-[12px] focus:bg-[#16A34A] focus:text-white focus:text-xs focus:font-semibold"
          >
            Skip to main content
          </a>
          <Navbar />
          <main id="main-content" className="flex-1 pb-24 md:pb-0">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutUsPage />} />
              <Route path="/rates" element={<ScrapRatesPage />} />
              <Route path="/bulk" element={<BulkScrapPage />} />
              <Route path="/become-a-dealer" element={<DealerOnboardingPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/help" element={<HelpCentrePage />} />
              <Route path="/sell" element={<SellScrapPage />} />
              <Route path="/buyers" element={<BuyerDiscoveryPage />} />
              <Route path="/buyers/:id" element={<BuyerProfilePage />} />
              <Route path="/offers" element={<OfferComparisonPage />} />
              <Route path="/schedule-pickup" element={<SchedulePickupPage />} />
              <Route path="/orders" element={<OrderManagementPage />} />

              {/* Policy, Safety & Sitemap Routes */}
              <Route path="/legal/:slug" element={<LegalInfoPage pageType="legal" />} />
              <Route path="/safety-guidelines" element={<LegalInfoPage pageType="safety" />} />
              <Route path="/sitemap" element={<LegalInfoPage pageType="sitemap" />} />

              {/* Protected Customer Portal */}
              <Route path="/dashboard" element={<ProtectedRoute><CustomerDashboardPage /></ProtectedRoute>} />
              <Route path="/dashboard/orders" element={<ProtectedRoute><CustomerOrdersPage /></ProtectedRoute>} />
              <Route path="/dashboard/orders/:orderId" element={<ProtectedRoute><CustomerOrderDetailsPage /></ProtectedRoute>} />
              <Route path="/dashboard/messages" element={<ProtectedRoute><CustomerMessagesPage /></ProtectedRoute>} />
              <Route path="/dashboard/notifications" element={<ProtectedRoute><CustomerNotificationsPage /></ProtectedRoute>} />
              <Route path="/dashboard/earnings" element={<ProtectedRoute><CustomerEarningsPage /></ProtectedRoute>} />
              <Route path="/dashboard/saved-dealers" element={<ProtectedRoute><CustomerSavedDealersPage /></ProtectedRoute>} />
              <Route path="/dashboard/profile" element={<ProtectedRoute><CustomerProfilePage /></ProtectedRoute>} />
              <Route path="/dashboard/settings" element={<ProtectedRoute><CustomerSettingsPage /></ProtectedRoute>} />
              <Route path="/dashboard/support" element={<ProtectedRoute><CustomerSupportPage /></ProtectedRoute>} />

              {/* Protected Dealer Portal */}
              <Route path="/dealer" element={<ProtectedRoute><DealerDashboardPage /></ProtectedRoute>} />
              <Route path="/dealer/requests" element={<ProtectedRoute><DealerIncomingRequestsPage /></ProtectedRoute>} />
              <Route path="/dealer/submit-offer" element={<ProtectedRoute><DealerSubmitOfferPage /></ProtectedRoute>} />
              <Route path="/dealer/submit-offer/:listingId" element={<ProtectedRoute><DealerSubmitOfferPage /></ProtectedRoute>} />
              <Route path="/dealer/offers" element={<ProtectedRoute><DealerMyOffersPage /></ProtectedRoute>} />
              <Route path="/dealer/pickups" element={<ProtectedRoute><DealerPickupsPage /></ProtectedRoute>} />
              <Route path="/dealer/pricing" element={<ProtectedRoute><DealerPricingPage /></ProtectedRoute>} />
              <Route path="/dealer/inventory" element={<ProtectedRoute><DealerInventoryPage /></ProtectedRoute>} />
              <Route path="/dealer/earnings" element={<ProtectedRoute><DealerEarningsPage /></ProtectedRoute>} />
              <Route path="/dealer/customers" element={<ProtectedRoute><DealerCustomersPage /></ProtectedRoute>} />
              <Route path="/dealer/reviews" element={<ProtectedRoute><DealerReviewsPage /></ProtectedRoute>} />
              <Route path="/dealer/profile" element={<ProtectedRoute><DealerBusinessProfilePage /></ProtectedRoute>} />
              <Route path="/dealer/settings" element={<ProtectedRoute><DealerSettingsPage /></ProtectedRoute>} />

              {/* Admin Portal */}
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/users" element={<AdminUsersPage />} />
              <Route path="/admin/dealers" element={<AdminDealersPage />} />
              <Route path="/admin/verification" element={<AdminDealersPage verificationOnly />} />
              <Route path="/admin/orders" element={<AdminOrdersPage />} />
              <Route path="/admin/categories" element={<AdminCategoriesPage />} />
              <Route path="/admin/pricing" element={<AdminPricingPage />} />
              <Route path="/admin/transactions" element={<AdminTransactionsPage />} />
              <Route path="/admin/disputes" element={<AdminDisputesPage />} />
              <Route path="/admin/reviews" element={<AdminReviewsPage />} />
              <Route path="/admin/content" element={<AdminContentPage />} />
              <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
              <Route path="/admin/notifications" element={<AdminNotificationsPage />} />
              <Route path="/admin/roles" element={<AdminRolesPage />} />
              <Route path="/admin/settings" element={<AdminSettingsPage />} />

              {/* Auth */}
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
