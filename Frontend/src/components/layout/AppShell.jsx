import { useState, useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext.jsx";
import { useNotifications } from "../../context/NotificationContext.jsx";
import NotificationPanel from "../ui/NotificationPanel.jsx";
import {
  LayoutDashboard, Users, Globe, Plus, User, LogOut,
  Bell, MessageSquare, Calendar, ChevronLeft, ChevronRight,
  Zap, Search, X, Settings,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { API_URL } from "../../config.js";

const NAV = [
  { to: "/dashboard",  icon: LayoutDashboard, label: "Dashboard" },
  { to: "/my-groups",  icon: Users,            label: "My Groups" },
  { to: "/groups",     icon: Globe,            label: "Discover" },
  { to: "/people",     icon: MessageSquare,    label: "People" },
];

export default function AppShell({ children }) {
  const { user, logout } = useContext(AuthContext);
  const { unreadCount } = useNotifications();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isChat = location.pathname.match(/^\/groups\/[^/]+$/);

  const handleLogout = () => { logout(); navigate("/"); };

  const baseURL = API_URL.replace("/api", "");
  const avatar = user?.profileImage
    ? (user.profileImage.startsWith("http") ? user.profileImage : `${baseURL}${user.profileImage}`)
    : null;

  const sidebarWidth = collapsed ? "w-16" : "w-60";

  return (
    <div className="flex h-screen bg-surface overflow-hidden">
      {/* ── SIDEBAR desktop ─────────────────────────── */}
      <aside className={`hidden md:flex flex-col ${sidebarWidth} transition-all duration-200 bg-surface-card border-r border-surface-border shrink-0 z-30`}>
        {/* Logo row */}
        <div className={`flex items-center h-14 px-3 border-b border-surface-border ${collapsed ? "justify-center" : "justify-between"}`}>
          {!collapsed && (
            <Link to="/dashboard" className="flex items-center gap-2 group">
              <div className="w-7 h-7 bg-brand-600 rounded-lg flex items-center justify-center group-hover:bg-brand-500 transition shrink-0">
                <Zap size={14} className="text-white" />
              </div>
              <span className="font-bold text-white text-[15px] tracking-tight">SkillSync</span>
            </Link>
          )}
          {collapsed && (
            <Link to="/dashboard">
              <div className="w-7 h-7 bg-brand-600 rounded-lg flex items-center justify-center hover:bg-brand-500 transition">
                <Zap size={14} className="text-white" />
              </div>
            </Link>
          )}
          {!collapsed && (
            <button onClick={() => setCollapsed(true)} className="text-slate-500 hover:text-white transition p-1 rounded">
              <ChevronLeft size={16} />
            </button>
          )}
        </div>

        {/* Nav links */}
        <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
          {NAV.map(({ to, icon: Icon, label }) => {
            const active = location.pathname === to || (to !== "/dashboard" && location.pathname.startsWith(to));
            return (
              <Link
                key={to}
                to={to}
                title={collapsed ? label : undefined}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 group
                  ${active ? "bg-brand-600/15 text-brand-400" : "text-slate-400 hover:text-white hover:bg-surface-elevated"}
                  ${collapsed ? "justify-center" : ""}`}
              >
                <Icon size={18} className="shrink-0" />
                {!collapsed && <span>{label}</span>}
              </Link>
            );
          })}

          {/* Divider */}
          <div className="border-t border-surface-border my-2" />

          <Link
            to="/groups/create"
            title={collapsed ? "New Group" : undefined}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-400 hover:text-brand-400 hover:bg-brand-600/10 transition ${collapsed ? "justify-center" : ""}`}
          >
            <Plus size={18} className="shrink-0" />
            {!collapsed && <span>New Group</span>}
          </Link>
        </nav>

        {/* Bottom: notifications, profile */}
        <div className="px-2 pb-3 space-y-0.5 border-t border-surface-border pt-3">
          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifs(!showNotifs)}
              title={collapsed ? "Notifications" : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-surface-elevated transition relative ${collapsed ? "justify-center" : ""}`}
            >
              <div className="relative shrink-0">
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white text-[9px] flex items-center justify-center font-bold">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </div>
              {!collapsed && <span>Notifications</span>}
              {!collapsed && unreadCount > 0 && (
                <span className="ml-auto bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>
            {showNotifs && (
              <NotificationPanel onClose={() => setShowNotifs(false)} collapsed={collapsed} />
            )}
          </div>

          {/* Profile */}
          <Link
            to="/profile"
            title={collapsed ? "Profile" : undefined}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-surface-elevated transition ${collapsed ? "justify-center" : ""}`}
          >
            {avatar ? (
              <img src={avatar} alt="avatar" className="w-6 h-6 rounded-full object-cover shrink-0 ring-1 ring-brand-600/40" />
            ) : (
              <div className="w-6 h-6 rounded-full bg-brand-600/30 flex items-center justify-center text-brand-400 text-xs font-bold shrink-0">
                {user?.name?.charAt(0)?.toUpperCase()}
              </div>
            )}
            {!collapsed && (
              <span className="truncate flex-1 min-w-0">{user?.name?.split(" ")[0]}</span>
            )}
          </Link>

          {/* Expand / Logout */}
          {collapsed ? (
            <button onClick={() => setCollapsed(false)} className="w-full flex justify-center px-3 py-2 text-slate-500 hover:text-white transition">
              <ChevronRight size={16} />
            </button>
          ) : (
            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition">
              <LogOut size={18} className="shrink-0" /> Sign out
            </button>
          )}
        </div>
      </aside>

      {/* ── MOBILE bottom nav ─────────────── */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-card border-t border-surface-border flex items-center justify-around px-2 py-2">
        {NAV.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to || (to !== "/dashboard" && location.pathname.startsWith(to));
          return (
            <Link key={to} to={to} className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition ${active ? "text-brand-400" : "text-slate-500 hover:text-white"}`}>
              <Icon size={20} />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          );
        })}
        <button onClick={() => setShowNotifs(!showNotifs)} className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg text-slate-500 hover:text-white transition relative">
          <div className="relative">
            <Bell size={20} />
            {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white text-[9px] flex items-center justify-center font-bold">{unreadCount > 9 ? "9+" : unreadCount}</span>}
          </div>
          <span className="text-[10px] font-medium">Alerts</span>
        </button>
        <Link to="/profile" className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg text-slate-500 hover:text-white transition">
          <User size={20} />
          <span className="text-[10px] font-medium">Profile</span>
        </Link>
      </div>

      {/* ── MAIN content ─────────────────── */}
      <main className={`flex-1 overflow-hidden flex flex-col min-w-0 ${isChat ? "" : "pb-16 md:pb-0"}`}>
        {children}
      </main>

      {/* Mobile notification panel */}
      {showNotifs && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/60" onClick={() => setShowNotifs(false)}>
          <div className="absolute bottom-20 left-2 right-2" onClick={(e) => e.stopPropagation()}>
            <NotificationPanel onClose={() => setShowNotifs(false)} mobile />
          </div>
        </div>
      )}
    </div>
  );
}
