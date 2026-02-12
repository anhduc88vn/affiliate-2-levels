import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// Layouts
import { MainLayout } from "@/components/layout/MainLayout";
import { AdminLayout } from "@/components/layout/AdminLayout";

// Public Pages
import { HomePage } from "@/pages/HomePage";
import { LoginPage } from "@/pages/LoginPage";
import { RegisterPage } from "@/pages/RegisterPage";

// Affiliate Pages
import { DashboardPage } from "@/pages/affiliate/DashboardPage";
import { ProfilePage } from "@/pages/affiliate/ProfilePage";
import { SubAffiliatesPage } from "@/pages/affiliate/SubAffiliatesPage";
import { EarningsPage } from "@/pages/affiliate/EarningsPage";
import { PayoutsPage } from "@/pages/affiliate/PayoutsPage";

// Admin Pages
import { DashboardPage as AdminDashboardPage } from "@/pages/admin/DashboardPage";
import { AffiliatesPage as AdminAffiliatesPage } from "@/pages/admin/AffiliatesPage";
import AdminCampaignsPage from "@/pages/admin/CampaignsPage";
import { ConversionsPage as AdminConversionsPage } from "@/pages/admin/ConversionsPage";
import AdminPayoutsPage from "@/pages/admin/PayoutsPage";
import { SettingsPage as AdminSettingsPage } from "@/pages/admin/SettingsPage";

// Auth Guard Component
import { useAuth } from "@/stores/authStore";

// Protected Route wrapper
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

// Create React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Affiliate routes */}
          <Route
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/sub-affiliates" element={<SubAffiliatesPage />} />
            <Route path="/earnings" element={<EarningsPage />} />
            <Route path="/payouts" element={<PayoutsPage />} />
          </Route>

          {/* Protected Admin routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="affiliates" element={<AdminAffiliatesPage />} />
            <Route path="campaigns" element={<AdminCampaignsPage />} />
            <Route path="conversions" element={<AdminConversionsPage />} />
            <Route path="payouts" element={<AdminPayoutsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>

          {/* 404 */}
          <Route
            path="*"
            element={
              <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                  <h1 className="text-4xl font-bold text-slate-900">404</h1>
                  <p className="mt-2 text-slate-600">Page not found</p>
                </div>
              </div>
            }
          />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
