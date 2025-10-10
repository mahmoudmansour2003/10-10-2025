import React, { useState, useEffect } from 'react';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Header from "@/components/Header";
import Index from "./pages/Index";
import Network from "./pages/Network";
import Solutions from "./pages/Solutions";
import BusinessSolutions from "./pages/business/Solutions";
import BusinessCaseStudies from "./pages/business/CaseStudies";
import BusinessPricing from "./pages/business/Pricing";
import ContactSales from "./pages/ContactSales";
import Contact from "./pages/Contact";
import Resources from "./pages/Resources";
import NewsPage from "./pages/NewsPage";
import Training from "./pages/Training";
import NotFound from "./pages/NotFound";

import StoreNew from "./pages/StoreNew";
import PulsarPlus from "./pages/pulsar-plus";
import Login from "./pages/Login";
import Cart from "./pages/cart";
import PurchaseSuccess from "./pages/PurchaseSuccess";
import Landing from "./pages/Landing";
import QuoteRequest from "./pages/QuoteRequest";
import PartnerProgram from "./pages/PartnerProgram";
import PartnerMarketplace from "./pages/PartnerMarketplace";
import Smartplug from "./pages/Smartplug";
import TheAppPage from "./components/TheAppPage";
import Fastplug from "./pages/Fastplug";
import ScrollToTopArrow from './components/ui/ScrollToTopArrow';
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import { NotificationProvider } from "@/context/NotificationContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import PublicRoute from "@/components/PublicRoute";
import OptionalAuthRoute from "@/components/OptionalAuthRoute";
import Checkout from "./pages/checkout";
import MobileCharger from "./pages/mobile-charger";
import AdminPanelNew from "./pages/AdminPanelNew";
import ModeratorDashboard from "./pages/ModeratorDashboard";
import PartnerDashboardEnhanced from "./pages/PartnerDashboardEnhanced";
import PartnerApplication from "./pages/PartnerApplication";
import PartnerOfferCreate from "./pages/PartnerOfferCreate";
import PartnerOfferDetail from "./pages/PartnerOfferDetail";
import UserProfile from "./pages/UserProfile";
import UserProfileEnhanced from "./pages/UserProfileEnhanced";
import EditProfile from "./pages/EditProfile";
import VerifyEmail from "./pages/VerifyEmail";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import OrderDetails from "./pages/OrderDetails";
import SupportPage from "./pages/SupportPage";
import UnderConstruction from "./pages/UnderConstruction";
import NotificationTest from "./components/NotificationTest";
import DatabaseInit from "./components/DatabaseInit";
import NotificationsPage from "./pages/NotificationsPage";
import i1n from './i18n';

const queryClient = new QueryClient();

const AppContent = () => {
  const location = useLocation();
  const showHeader = location.pathname !== '/';

  return (
    <>
      {showHeader && <Header />}
      {showHeader && <ScrollToTopArrow />}
      <div className={showHeader ? "pt-24" : ""}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          
          {/* Protected Routes */}
          <Route path="/home" element={<Index />} />
          {/* Public Routes - Accessible without login */}
          <Route path="/network" element={<Network />} />
          <Route path="/solutions" element={<Solutions />} />
          <Route path="/training" element={<UnderConstruction />} />
          {/* For Businesses */}
          <Route path="/business/solutions" element={<BusinessSolutions />} />
          <Route path="/business/case-studies" element={<BusinessCaseStudies />} />
          <Route path="/business/pricing" element={<BusinessPricing />} />
          <Route path="/contact-sales" element={<ContactSales />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/news" element={<NewsPage />} />
          
          {/* Optional Auth Routes - Work for both authenticated and non-authenticated users */}
          <Route path="/store" element={
            <ProtectedRoute>
              <StoreNew />
            </ProtectedRoute>
          } />
          <Route path="/store/pulsar-plus" element={
            <ProtectedRoute>
              <PulsarPlus />
            </ProtectedRoute>
          } />
          <Route path="/mobile-charger" element={
            <ProtectedRoute>
              <MobileCharger />
            </ProtectedRoute>
          } />
          <Route path="/cart" element={
            <ProtectedRoute>
              <Cart />
            </ProtectedRoute>
          } />
          <Route path="/purchase-success" element={
            <ProtectedRoute>
              <PurchaseSuccess />
            </ProtectedRoute>
          } />
          <Route path="/checkout" element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          } />
          <Route path="/quote-request" element={
            <ProtectedRoute>
              <QuoteRequest />
            </ProtectedRoute>
          } />
          <Route path="/partner-program" element={<PartnerProgram />} />
          <Route path="/partner-marketplace" element={<PartnerMarketplace />} />
          <Route path="/smartplug" element={
            <ProtectedRoute>
              <PulsarPlus />
            </ProtectedRoute>
          } />
          <Route path="/the-app" element={
            <ProtectedRoute>
              <TheAppPage />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <UserProfileEnhanced />
            </ProtectedRoute>
          } />
          <Route path="/profile-old" element={
            <ProtectedRoute>
              <UserProfile />
            </ProtectedRoute>
          } />
          <Route path="/edit-profile" element={
            <ProtectedRoute>
              <EditProfile />
            </ProtectedRoute>
          } />
          <Route path="/fastplug" element={
            <ProtectedRoute>
              <Fastplug />
            </ProtectedRoute>
          } />
          
          {/* Admin Routes */}
          <Route path="/admin" element={
            <ProtectedRoute requireAdmin={true}>
              <AdminPanelNew />
            </ProtectedRoute>
          } />
          
          {/* Moderator Routes */}
          <Route path="/moderator" element={
            <ProtectedRoute requireModerator={true}>
              <ModeratorDashboard />
            </ProtectedRoute>
          } />
          
          {/* Partner Routes */}
          <Route path="/partner-portal" element={
            <ProtectedRoute requirePartner={true}>
              <PartnerDashboardEnhanced />
            </ProtectedRoute>
          } />
          <Route path="/enhanced-partner-portal" element={
            <ProtectedRoute requirePartner={true}>
              <PartnerDashboardEnhanced />
            </ProtectedRoute>
          } />
          <Route path="/partner-application" element={
            <ProtectedRoute>
              <PartnerApplication />
            </ProtectedRoute>
          } />
          <Route path="/partner/offers/create" element={
            <ProtectedRoute requirePartner={true}>
              <PartnerOfferCreate />
            </ProtectedRoute>
          } />
          <Route path="/partner-offer/:id" element={<PartnerOfferDetail />} />
          <Route path="/orders/:id" element={
            <ProtectedRoute>
              <OrderDetails />
            </ProtectedRoute>
          } />
          <Route path="/partner-orders/:id" element={
            <ProtectedRoute>
              <OrderDetails />
            </ProtectedRoute>
          } />
          <Route path="/support" element={
            <ProtectedRoute>
              <SupportPage />
            </ProtectedRoute>
          } />
          <Route path="/notification-test" element={
            <ProtectedRoute>
              <NotificationTest />
            </ProtectedRoute>
          } />
          <Route path="/database-init" element={
            <ProtectedRoute>
              <DatabaseInit />
            </ProtectedRoute>
          } />
          <Route path="/notifications" element={
            <ProtectedRoute>
              <NotificationsPage />
            </ProtectedRoute>
          } />
          <Route path="/partner-marketplace" element={<PartnerMarketplace />} />
          
          {/* Under Construction Routes */}
          <Route path="/business" element={<UnderConstruction />} />
          <Route path="/business/solutions" element={<UnderConstruction />} />
          <Route path="/business/case-studies" element={<UnderConstruction />} />
          <Route path="/business/pricing" element={<UnderConstruction />} />
          <Route path="/domestic" element={<UnderConstruction />} />
          <Route path="/domestic/home-charging" element={<UnderConstruction />} />
          <Route path="/domestic/smart-devices" element={<UnderConstruction />} />
          <Route path="/domestic/support" element={<UnderConstruction />} />
          <Route path="/partner/resources" element={<Resources />} />
          <Route path="/partner/contact" element={<Contact />} />
          <Route path="/training" element={<UnderConstruction />} />
          
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </>
  );
};

const App = () => {
  const [, setLanguage] = useState(i1n.language);

  useEffect(() => {
    const handleLanguageChange = (lng: string) => {
      setLanguage(lng);
    };

    i1n.on('languageChanged', handleLanguageChange);

    return () => {
      i1n.off('languageChanged', handleLanguageChange);
    };
  }, []);

  return (
    <>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter
          future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true
          }}
        >
          <AuthProvider>
            <NotificationProvider>
              <CartProvider>
                <TooltipProvider>
                  <AppContent />
                </TooltipProvider>
              </CartProvider>
            </NotificationProvider>
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
      <Toaster />
      <Sonner />
    </>
  );
};

export default App;
