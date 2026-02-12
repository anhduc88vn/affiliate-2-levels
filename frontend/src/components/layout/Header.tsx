import { Bell, User, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header
      className={cn(
        "h-16 bg-white border-b border-slate-200",
        "flex items-center justify-between px-4 lg:px-6",
        "sticky top-0 z-30"
      )}
    >
      {/* Left side */}
      <div className="flex items-center gap-4">
        {/* Mobile menu button */}
        <button
          className="lg:hidden p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          <Menu className="h-5 w-5" />
        </button>

        <h1 className="text-lg font-semibold text-slate-900 hidden sm:block">
          Dashboard
        </h1>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2 lg:gap-4">
        {/* Notifications */}
        <button
          className={cn(
            "relative p-2 rounded-lg text-slate-500",
            "hover:bg-slate-100 transition-colors"
          )}
        >
          <Bell className="h-5 w-5" />
          {/* Notification badge */}
          <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-danger-500 rounded-full" />
        </button>

        {/* User menu */}
        <button
          className={cn(
            "flex items-center gap-2 px-2 py-1.5 rounded-lg",
            "text-slate-700 hover:bg-slate-100",
            "transition-colors"
          )}
        >
          <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
            <User className="h-4 w-4 text-primary-600" />
          </div>
          <span className="text-sm font-medium hidden sm:block">
            John Doe
          </span>
        </button>
      </div>
    </header>
  );
}
