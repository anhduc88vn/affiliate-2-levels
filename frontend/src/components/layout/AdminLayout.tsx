import { Navigate, Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { useIsAdmin } from "@/stores/authStore";

export function AdminLayout() {
  const isAdmin = useIsAdmin();

  // Redirect non-admin users
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Sidebar - fixed on desktop */}
      <Sidebar />

      {/* Main content */}
      <div className="lg:ml-64">
        {/* Header - sticky */}
        <Header />

        {/* Page content */}
        <main className="p-6 lg:p-8">
          <div className="mx-auto max-w-7xl space-y-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
