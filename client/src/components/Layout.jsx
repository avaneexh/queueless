import { BellRing, Building2, ChevronRight, LayoutDashboard, LogOut, Ticket } from "lucide-react";
import { Link, NavLink, Outlet } from "react-router-dom";

import { toTitleCase } from "../lib/formatters";
import { useAuthStore } from "../store/authStore";

const navLinkClass = ({ isActive }) =>
  [
    "rounded-full px-4 py-2 text-sm font-semibold transition",
    isActive ? "bg-blue-700 text-white" : "text-slate-600 hover:bg-white hover:text-blue-700",
  ].join(" ");

export default function Layout() {
  const { token, user, logout } = useAuthStore();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-white/60 bg-shell/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-700 text-white shadow-soft">
              <Ticket className="h-5 w-5" />
            </div>
            <div>
              <p className="font-heading text-xl font-bold text-blue-900">QueueLess</p>
              <p className="text-xs uppercase tracking-[0.24em] text-orange-700">Smart Queueing</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-2 md:flex">
            <NavLink to="/" className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/register-business" className={navLinkClass}>
              Register Business
            </NavLink>
            <NavLink to="/history" className={navLinkClass}>
              Track Token
            </NavLink>
            {token ? (
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
            ) : (
              <NavLink to="/login" className={navLinkClass}>
                Staff Login
              </NavLink>
            )}
          </nav>

          <div className="flex items-center gap-2">
            <Link to="/history" className="hidden rounded-full border border-white/70 bg-white px-4 py-2 text-sm font-semibold text-slate-700 sm:inline-flex">
              Track Token
            </Link>
            {token ? (
              <button type="button" onClick={logout} className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white">
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            ) : (
              <Link to="/login" className="inline-flex items-center gap-2 rounded-full bg-blue-700 px-4 py-2 text-sm font-semibold text-white">
                <LayoutDashboard className="h-4 w-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {user ? (
          <div className="mb-6 flex flex-wrap items-center gap-3 rounded-3xl border border-blue-100 bg-white/80 px-5 py-4 text-sm shadow-soft">
            <BellRing className="h-4 w-4 text-orange-700" />
            <span className="font-semibold text-blue-900">{user.name}</span>
            <span className="text-slate-500">{toTitleCase(user.role.replaceAll("_", " "))}</span>
            <ChevronRight className="h-4 w-4 text-slate-300" />
            <span className="text-slate-600">
              {user.business?.name ? `Managing ${user.business.name}` : "Managing the QueueLess platform"}
            </span>
            {user.business?.status ? (
              <span className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                <Building2 className="h-3.5 w-3.5" />
                {toTitleCase(user.business.status)}
              </span>
            ) : null}
          </div>
        ) : null}

        <Outlet />
      </main>
    </div>
  );
}
