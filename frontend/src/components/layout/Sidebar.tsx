import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useIsAdmin, useIsAffiliate } from "@/stores/authStore";
import {
  LayoutDashboard,
  Users,
  Link,
  Wallet,
  Settings,
  LogOut,
  Target,
  ShoppingCart,
  CreditCard,
  Shield,
} from "lucide-react";

// Navigation items for Affiliate users
const affiliateNavItems = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/sub-affiliates", label: "Sub-Affiliates", icon: Users },
  { path: "/links", label: "Links", icon: Link },
  { path: "/earnings", label: "Earnings", icon: Wallet },
  { path: "/payouts", label: "Payouts", icon: CreditCard },
  { path: "/profile", label: "Profile", icon: Settings },
];

// Navigation items for Admin users
const adminNavItems = [
  { path: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/admin/affiliates", label: "Affiliates", icon: Users },
  { path: "/admin/campaigns", label: "Campaigns", icon: Target },
  { path: "/admin/conversions", label: "Conversions", icon: ShoppingCart },
  { path: "/admin/payouts", label: "Payouts", icon: CreditCard },
  { path: "/admin/settings", label: "Settings", icon: Shield },
];

export function Sidebar() {
  const location = useLocation();
  const isAdmin = useIsAdmin();

  // Determine which navigation to show
  const isAdminRoute = location.pathname.startsWith("/admin");
  const navItems = isAdminRoute || isAdmin ? adminNavItems : affiliateNavItems;
  const userRoleLabel = isAdminRoute || isAdmin ? "Admin Portal" : "Affiliate Portal";

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen w-64",
        "bg-white border-r border-slate-200",
        "hidden lg:flex lg:flex-col"
      )}
    >
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-slate-100">
        <NavLink to="/" className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">AF</span>
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold text-slate-900 leading-tight">
              Affiliate Pro
            </span>
            <span className="text-xs text-slate-500">{userRoleLabel}</span>
          </div>
        </NavLink>
      </div>

      {/* Role Switcher (only for admin users) */}
      {isAdmin && (
        <div className="px-4 py-3 border-b border-slate-100">
          <div className="flex rounded-lg bg-slate-100 p-1">
            <NavLink
              to="/admin/dashboard"
              className={cn(
                "flex-1 px-3 py-1.5 text-xs font-medium rounded-md text-center transition-colors",
                isAdminRoute
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              Admin
            </NavLink>
            <NavLink
              to="/dashboard"
              className={cn(
                "flex-1 px-3 py-1.5 text-xs font-medium rounded-md text-center transition-colors",
                !isAdminRoute
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              Affiliate
            </NavLink>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg",
                "text-sm font-medium transition-colors",
                isActive
                  ? "bg-indigo-50 text-indigo-600 border-l-4 border-indigo-600"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <Icon className={cn("h-5 w-5", isActive && "text-indigo-600")} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-slate-100">
        <button
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 w-full rounded-lg",
            "text-sm font-medium text-slate-600",
            "hover:bg-slate-100 hover:text-slate-900 transition-colors"
          )}
          onClick={() => {
            localStorage.removeItem("token");
            window.location.href = "/login";
          }}
        >
          <LogOut className="h-5 w-5" />
          Đăng xuất
        </button>
      </div>
    </aside>
  );
}
