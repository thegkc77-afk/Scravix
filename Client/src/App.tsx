import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import { MarketplaceProvider } from './context/MarketplaceContext';
import { Navbar } from './components/layout/Navbar';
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

export function App() {
  return (
    <MarketplaceProvider>
      <BrowserRouter>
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
              <Route path="/dashboard" element={<CustomerDashboardPage />} />
              <Route path="/dashboard/orders" element={<CustomerOrdersPage />} />
              <Route path="/dashboard/orders/:orderId" element={<CustomerOrderDetailsPage />} />
              <Route path="/dashboard/messages" element={<CustomerMessagesPage />} />
              <Route path="/dashboard/notifications" element={<CustomerNotificationsPage />} />
              <Route path="/dashboard/earnings" element={<CustomerEarningsPage />} />
              <Route path="/dashboard/saved-dealers" element={<CustomerSavedDealersPage />} />
              <Route path="/dashboard/profile" element={<CustomerProfilePage />} />
              <Route path="/dashboard/settings" element={<CustomerSettingsPage />} />
              <Route path="/dashboard/support" element={<CustomerSupportPage />} />
              <Route path="/dealer" element={<DealerDashboardPage />} />
              <Route path="/dealer/requests" element={<DealerIncomingRequestsPage />} />
              <Route path="/dealer/submit-offer" element={<DealerSubmitOfferPage />} />
              <Route path="/dealer/submit-offer/:listingId" element={<DealerSubmitOfferPage />} />
              <Route path="/dealer/offers" element={<DealerMyOffersPage />} />
              <Route path="/dealer/pickups" element={<DealerPickupsPage />} />
              <Route path="/dealer/pricing" element={<DealerPricingPage />} />
              <Route path="/dealer/inventory" element={<DealerInventoryPage />} />
              <Route path="/dealer/earnings" element={<DealerEarningsPage />} />
              <Route path="/dealer/customers" element={<DealerCustomersPage />} />
              <Route path="/dealer/reviews" element={<DealerReviewsPage />} />
              <Route path="/dealer/profile" element={<DealerBusinessProfilePage />} />
              <Route path="/dealer/settings" element={<DealerSettingsPage />} />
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
              <Route path="/auth/:mode" element={<AuthPage />} />
              <Route path="/auth" element={<Navigate to="/auth/login" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <MobileBottomNav />
        </div>
      </BrowserRouter>
    </MarketplaceProvider>
  );
}

export default App;
