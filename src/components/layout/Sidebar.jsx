import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import ConfirmDialog from "../common/ConfirmDialog";
import pupLogo from "../../../Polytechnic_University_of_the_Philippines_Bataan_Logo.png";
import {
  LayoutDashboard, Users, BookMarked,
  DoorOpen, CalendarDays, CalendarCheck, Printer,
  LogOut, Menu, X, Settings
} from "lucide-react";

const navItems = [
  { label: "Dashboard",           path: "/dashboard",        icon: LayoutDashboard },
  { label: "Curriculum",          path: "/curriculum",       icon: BookMarked },
  { label: "Faculty Members",     path: "/faculty",          icon: Users },
  { label: "Rooms",               path: "/rooms",            icon: DoorOpen },
  { label: "Scheduling", path: "/schedules",        icon: CalendarDays },
  { label: "Faculty Schedule",    path: "/faculty-schedule", icon: CalendarCheck },
  { label: "Offerings",  path: "/printable",        icon: Printer },
];

const Sidebar = ({ mobileOpen, onMobileClose }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      setLogoutConfirmOpen(false);
      navigate("/login", { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onMobileClose}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen h-[100dvh] w-64 flex-col bg-pup-maroon text-white transition-transform duration-300 ease-in-out lg:relative lg:z-auto lg:h-screen lg:flex-shrink-0 lg:transition-[width] ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${collapsed ? "lg:w-16" : "lg:w-64"}`}
      >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
        {collapsed && !mobileOpen ? (
          <div className="flex w-full items-center justify-center">
            <img
              src={pupLogo}
              alt="PUP Bataan logo"
              className="h-8 w-8 rounded-full object-cover bg-white/10 p-1"
            />
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <img
              src={pupLogo}
              alt="PUP Bataan logo"
              className="h-11 w-11 rounded-full object-cover bg-white/10 p-1.5"
            />
            <div>
              <p className="text-sm font-bold leading-tight tracking-wide">COSMOS</p>
              <p className="text-xs text-white/50">Admin Panel</p>
            </div>
          </div>
        )}
        {mobileOpen ? (
          <button
            type="button"
            onClick={onMobileClose}
            aria-label="Close navigation menu"
            className="ml-auto rounded-md p-1.5 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 lg:hidden"
          >
            <X size={18} />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
            className="ml-auto hidden rounded-md p-1.5 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 lg:inline-flex"
          >
            {collapsed ? <Menu size={18} /> : <X size={18} />}
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-0.5">
        {navItems.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            title={collapsed ? label : ""}
            onClick={onMobileClose}
            className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
              transition-colors duration-150
              ${isActive
                ? "bg-white text-pup-maroon font-semibold"
                : "text-white/80 hover:bg-white/10 hover:text-white"
              }
            `}
          >
            <Icon size={18} className="flex-shrink-0" />
            {(!collapsed || mobileOpen) && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User Info + Account Settings + Logout */}
      <div className="border-t border-white/10 p-3 space-y-1">
        {(!collapsed || mobileOpen) && (
          <div className="flex min-w-0 items-center gap-3 px-2 py-2">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-bold">
              {user?.name?.charAt(0) ?? "A"}
            </div>
            <div className="min-w-0 flex-1 overflow-hidden">
              <p className="text-sm font-medium truncate leading-tight">
                {user?.name ?? "Admin User"}
              </p>
              <p className="text-xs text-white/50 truncate">
                {user?.email ?? "admin@pup.edu.ph"}
              </p>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => {
            onMobileClose?.();
            navigate("/settings");
          }}
          title={collapsed ? "Account settings" : ""}
          aria-label="Account settings"
          className={`flex w-full items-center rounded-lg text-sm transition-colors ${
            collapsed && !mobileOpen ? "justify-center px-2 py-3" : "gap-3 px-3 py-2.5"
          } text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60`}
        >
          <Settings size={collapsed && !mobileOpen ? 20 : 18} className="flex-shrink-0" />
          {(!collapsed || mobileOpen) && <span>Account Settings</span>}
        </button>
        <button
          onClick={() => setLogoutConfirmOpen(true)}
          title={collapsed ? "Logout" : ""}
          aria-label="Logout"
          className={`flex items-center w-full rounded-lg text-sm transition-colors ${
            collapsed && !mobileOpen ? "justify-center px-2 py-3" : "gap-3 px-3 py-2.5"
          } text-white/80 hover:bg-red-500/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60`}
        >
          <LogOut size={collapsed && !mobileOpen ? 20 : 18} strokeWidth={2} className="flex-shrink-0" />
          {(!collapsed || mobileOpen) && <span>Logout</span>}
        </button>
      </div>

      </aside>
      <ConfirmDialog
        open={logoutConfirmOpen}
        title="Log out of COSMOS?"
        message="You will need to sign in again to access the system."
        confirmLabel="Logout"
        confirmStyle="danger"
        loading={loggingOut}
        loadingLabel="Logging out..."
        requireAuthentication={false}
        onConfirm={handleLogout}
        onCancel={() => setLogoutConfirmOpen(false)}
      />
    </>
  );
};

export default Sidebar;