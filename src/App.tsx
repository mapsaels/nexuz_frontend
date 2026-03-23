import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import OfflineBanner from "@/components/OfflineBanner";
import ErrorBoundary from "@/components/ErrorBoundary";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { CompanyProvider } from "@/contexts/CompanyContext";
import { RoleProvider } from "@/contexts/RoleContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminRoute from "@/components/admin/AdminRoute";
import AdminLayout from "@/components/admin/AdminLayout";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import PendingApproval from "./pages/PendingApproval";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import Trips from "./pages/Trips";
import Assets from "./pages/Assets";
import Finance from "./pages/Finance";
import Clients from "./pages/Clients";
import Reports from "./pages/Reports";
import Tracking from "./pages/Tracking";
import Workshop from "./pages/Workshop";
import Suppliers from "./pages/Suppliers";
import Approvals from "./pages/Approvals";
import AIAlerts from "./pages/AIAlerts";
import NotFound from "./pages/NotFound";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Features from "./pages/Features";
import Pricing from "./pages/Pricing";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Blog from "./pages/Blog";
import Install from "./pages/Install";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminClients from "./pages/admin/AdminClients";
import AdminSubscriptions from "./pages/admin/AdminSubscriptions";
import AdminTracking from "./pages/admin/AdminTracking";
import AdminIntegrations from "./pages/admin/AdminIntegrations";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminAI from "./pages/admin/AdminAI";
import AdminSupport from "./pages/admin/AdminSupport";
import AdminAnalytics from "./pages/admin/AdminAnalytics";

const queryClient = new QueryClient();
const routerBasename = import.meta.env.PROD ? "/nexuz" : "/";

const AdminPage = ({ children }: { children: React.ReactNode }) => (
  <AdminRoute><AdminLayout>{children}</AdminLayout></AdminRoute>
);

const App = () => (
  <ErrorBoundary>
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AuthProvider>
            <CompanyProvider>
              <RoleProvider>
                <LanguageProvider>
                  <Toaster />
                  <Sonner />
                  <OfflineBanner />
                  <BrowserRouter basename={routerBasename}>
                    <Routes>
                      <Route path="/" element={<Index />} />
                      <Route path="/features" element={<Features />} />
                      <Route path="/pricing" element={<Pricing />} />
                      <Route path="/about" element={<About />} />
                      <Route path="/contact" element={<Contact />} />
                      <Route path="/blog" element={<Blog />} />
                      <Route path="/auth" element={<Auth />} />
                      <Route path="/reset-password" element={<ResetPassword />} />
                      <Route path="/pending" element={<PendingApproval />} />
                      <Route path="/onboarding" element={<Onboarding />} />
                      <Route path="/install" element={<Install />} />
                      <Route path="/privacy" element={<Privacy />} />
                      <Route path="/terms" element={<Terms />} />
                      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                      <Route path="/trips" element={<ProtectedRoute><Trips /></ProtectedRoute>} />
                      <Route path="/assets" element={<ProtectedRoute><Assets /></ProtectedRoute>} />
                      <Route path="/finance" element={<ProtectedRoute><Finance /></ProtectedRoute>} />
                      <Route path="/clients" element={<ProtectedRoute><Clients /></ProtectedRoute>} />
                      <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
                      <Route path="/tracking" element={<ProtectedRoute><Tracking /></ProtectedRoute>} />
                      <Route path="/workshop" element={<ProtectedRoute><Workshop /></ProtectedRoute>} />
                      <Route path="/suppliers" element={<ProtectedRoute><Suppliers /></ProtectedRoute>} />
                      <Route path="/approvals" element={<ProtectedRoute><Approvals /></ProtectedRoute>} />
                      <Route path="/ai-alerts" element={<ProtectedRoute><AIAlerts /></ProtectedRoute>} />
                      {/* Admin routes */}
                      <Route path="/admin" element={<AdminPage><AdminDashboard /></AdminPage>} />
                      <Route path="/admin/clients" element={<AdminPage><AdminClients /></AdminPage>} />
                      <Route path="/admin/subscriptions" element={<AdminPage><AdminSubscriptions /></AdminPage>} />
                      <Route path="/admin/tracking" element={<AdminPage><AdminTracking /></AdminPage>} />
                      <Route path="/admin/integrations" element={<AdminPage><AdminIntegrations /></AdminPage>} />
                      <Route path="/admin/settings" element={<AdminPage><AdminSettings /></AdminPage>} />
                      <Route path="/admin/ai" element={<AdminPage><AdminAI /></AdminPage>} />
                      <Route path="/admin/support" element={<AdminPage><AdminSupport /></AdminPage>} />
                      <Route path="/admin/analytics" element={<AdminPage><AdminAnalytics /></AdminPage>} />
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </BrowserRouter>
                </LanguageProvider>
              </RoleProvider>
            </CompanyProvider>
          </AuthProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>
  </ErrorBoundary>
);

export default App;
