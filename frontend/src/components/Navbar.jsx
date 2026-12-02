import { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Rocket,
  Briefcase,
  Sparkles,
  LogOut,
  Menu,
  X,
  Zap,
} from "lucide-react";

function getStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const isAuthPage =
    location.pathname === "/" || location.pathname === "/register";

  if (isAuthPage) {
    return null;
  }

  const user = getStoredUser();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setMenuOpen(false);
    navigate("/");
  };

  const navItems = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/startup", label: "Startup", icon: Rocket },
    { to: "/investor", label: "Investor", icon: Briefcase },
    { to: "/matches", label: "AI Matches", icon: Sparkles },
  ];

  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-[#09090B]/80 border-b border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand Logo */}
        <NavLink
          to="/dashboard"
          className="flex items-center gap-2.5 text-[#FAFAFA] font-semibold tracking-tight shrink-0"
        >
          <span className="w-8 h-8 rounded-lg bg-[#6366F1]/15 border border-[#6366F1]/40 flex items-center justify-center text-[#6366F1]">
            <Zap className="w-4 h-4" />
          </span>
          <span className="text-sm sm:text-base font-semibold">
            VentureMatch
          </span>
          <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider rounded bg-zinc-900 border border-zinc-800 text-zinc-400">
            AI
          </span>
        </NavLink>

        {/* Center: Pill Navigation Tabs */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-1 bg-[#111114] border border-zinc-800 rounded-full p-1"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-[#18181B] text-[#FAFAFA] border border-zinc-700/80 shadow-sm"
                      : "text-zinc-400 hover:text-[#FAFAFA] border border-transparent"
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Right: User Profile + Logout */}
        <div className="flex items-center gap-2.5 shrink-0">
          {user && (
            <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#111114] border border-zinc-800 text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
              <span className="text-zinc-200 font-medium max-w-[120px] truncate">
                {user.name}
              </span>
              <span className="text-zinc-500 capitalize">
                {user.role || "member"}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111114] hover:bg-[#18181B] border border-zinc-800 hover:border-zinc-700 text-xs font-medium text-zinc-300 hover:text-[#FAFAFA] transition-all duration-200 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-zinc-400" />
            <span>Logout</span>
          </button>

          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#111114] border border-zinc-800 text-zinc-300 hover:text-[#FAFAFA] cursor-pointer"
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-zinc-800 bg-[#09090B]/95 px-4 py-3 flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-[#18181B] text-[#FAFAFA] border border-zinc-700"
                      : "text-zinc-400 hover:text-[#FAFAFA] hover:bg-[#111114]"
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      )}
    </header>
  );
}

export default Navbar;
