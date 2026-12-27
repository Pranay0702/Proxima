import { useCallback, useEffect, useState } from "react";
import { Outlet, Link, NavLink, useNavigate, useLocation, useOutletContext } from "react-router-dom";
import { Briefcase, Compass, Search, House, Bell, LogOut, MessageCircle, Users, X, type LucideIcon } from "lucide-react";
import { toast } from "react-toastify";
import {
  clearSession,
  errorMessage,
  getNotifications,
  getUnreadMessages,
  getUserprofile,
  markAllNotificationsRead,
  markNotificationRead,
} from "../config/api";
import type { AppNotification, User1 } from "../interfaces/register.interface";
import { socket, useSocketEvent } from "../realtime/socket";
import { timeAgo } from "../utils/timeAgo";
import { useSearch } from "../context/SearchContext";
import profile1 from "../../imgs/profile1.jpg";

interface NavItemProps {
  to: string;
  label: string;
  icon?: LucideIcon;
  avatar?: string;
  badge?: number;
  className?: string;
}

function NavItem({ to, label, icon: Icon, avatar, badge = 0, className = "" }: NavItemProps) {
  return (
    <NavLink
      to={to}
      aria-label={badge ? `${label}, ${badge} unread` : label}
      className={({ isActive }) => `relative flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${className} ${
        isActive ? "bg-indigo-600/10 text-indigo-400" : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
      }`}
    >
      {Icon && <Icon className="h-5 w-5 md:h-4 md:w-4" />}
      {avatar && <img src={avatar} alt="Avatar" className="h-5 w-5 rounded-full object-cover border border-slate-700" />}
      <span className="hidden xl:inline">{label}</span>
      {badge > 0 && (
        <span className="absolute -top-1 -right-1 flex h-5 min-w-5 px-1 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">{badge}</span>
      )}
    </NavLink>
  );
}

export interface LayoutContext {
  profile: User1 | null;
  setProfile: (profile: User1) => void;
}

export const useLayout = () => useOutletContext<LayoutContext>();

export default function AuthLayout() {
  const { searchTerm, setSearchTerm } = useSearch();
  const [profile, setProfile] = useState<User1 | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadMessages, setUnreadMessages] = useState(0);

  const navigate = useNavigate();
  const location = useLocation();

  const links = [
    { to: "/home", label: "Home", icon: House },
    { to: "/network", label: "Network", icon: Users },
    { to: "/jobs", label: "Jobs", icon: Briefcase },
    { to: "/messages", label: "Messages", icon: MessageCircle, badge: unreadMessages },
  ];

  const unreadCount = notifications.filter(n => !n.isRead).length;

  // Reloaded on every page change so the connection count and bell stay current.
  useEffect(() => {
    getUserprofile()
      .then(res => setProfile(res.data.user))
      .catch(err => toast.error(errorMessage(err), { toastId: "profile" }));
  }, [location.pathname]);

  const loadNotifications = useCallback(() => {
    getNotifications()
      .then(res => setNotifications(res.data.notifications))
      .catch(err => console.error("Error fetching notifications:", err));
  }, []);

  const loadUnread = useCallback(() => {
    getUnreadMessages()
      .then(res => setUnreadMessages(res.data.unread))
      .catch(err => console.error("Error fetching unread messages:", err));
  }, []);

  // One live connection for the whole signed-in area.
  useEffect(() => {
    socket.connect();
    return () => void socket.disconnect();
  }, []);

  // Loaded on every (re)connection, which also catches up on anything missed while offline.
  useSocketEvent("connect", () => {
    loadNotifications();
    loadUnread();
  });
  useEffect(() => {
    loadNotifications();
    loadUnread();
  }, [loadNotifications, loadUnread]);

  useSocketEvent("notification", (n: AppNotification) => {
    setNotifications(prev => [n, ...prev.filter(item => item.id !== n.id)]);
    toast.info(n.message, { toastId: n.id, onClick: () => handleNotificationClick(n) });
  });
  useSocketEvent("message", loadUnread);
  useSocketEvent("unread", loadUnread);

  const onLogout = () => {
    clearSession();
    navigate("/", { replace: true });
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const handleNotificationClick = (n: AppNotification) => {
    if (!n.isRead) {
      markNotificationRead(n.id).catch(err => toast.error(errorMessage(err)));
      setNotifications(prev => prev.map(item => item.id === n.id ? { ...item, isRead: true } : item));
    }
    setShowNotifications(false);
    if (n.type === "application") return navigate("/jobs?view=posted");
    const isPost = n.type === "like" || n.type === "comment";
    navigate(isPost || !n.actorId ? "/profile" : `/users/${n.actorId}`);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "like": return "❤️";
      case "comment": return "💬";
      case "connection":
      case "accepted": return "🤝";
      case "application": return "💼";
      default: return "🔔";
    }
  };

  return (
    <div className="min-h-screen bg-[#070913] text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30">
      {/* Navbar Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md">
        <div className="w-full max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          
          {/* Logo & Search */}
          <div className="flex items-center gap-6 flex-1 max-w-md">
            <Link to="/home" className="flex items-center gap-2 text-indigo-400 no-underline hover:text-indigo-300 transition-colors">
              <Compass className="h-6 w-6 animate-pulse" />
              <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">Proxima</span>
            </Link>
            
            {/* Global Search Bar */}
            <div className="relative w-full hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search professionals, skills, location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && navigate("/network")}
                className="w-full bg-slate-900/80 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 text-slate-200 placeholder-slate-500 transition-all"
              />
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex items-center gap-1">
            {links.map(link => <NavItem key={link.to} {...link} className="hidden md:flex" />)}

            {/* Notifications Toggle */}
            <button
              type="button"
              aria-label={`Notifications, ${unreadCount} unread`}
              onClick={() => setShowNotifications(!showNotifications)}
              className={`relative flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                showNotifications 
                  ? "bg-indigo-600/10 text-indigo-400" 
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
              }`}
            >
              <Bell className="h-4 w-4" />
              <span className="hidden xl:inline">Notifications</span>
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 sm:-right-2 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white ring-2 ring-slate-950">
                  {unreadCount}
                </span>
              )}
            </button>

            <NavItem to="/profile" label="Profile" avatar={profile?.profileImage || profile1} className="hidden md:flex" />

            <button
              type="button"
              aria-label="Logout"
              onClick={onLogout}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden xl:inline">Logout</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Notifications Overlay / Dropdown */}
      {showNotifications && (
        <div className="fixed inset-0 z-50 flex items-start justify-end px-4 py-20 pointer-events-none">
          <div className="w-full max-w-sm bg-slate-900/95 border border-slate-800/80 rounded-2xl shadow-2xl p-4 backdrop-blur-lg pointer-events-auto animate-in fade-in slide-in-from-top-5 duration-200">
            <div className="flex items-center justify-between border-b border-slate-800/85 pb-2 mb-3">
              <h4 className="text-base font-semibold text-slate-200">Notifications</h4>
              <div className="flex gap-2">
                <button
                  onClick={handleMarkAllRead}
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
                >
                  Mark all read
                </button>
                <button
                  onClick={() => setShowNotifications(false)}
                  className="text-slate-400 hover:text-slate-200 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="max-h-[350px] overflow-y-auto space-y-2">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-slate-500">
                  <Bell className="h-8 w-8 mb-2 opacity-50" />
                  <p className="text-sm">No notifications yet</p>
                </div>
              ) : (
                notifications.map(n => (
                  <div
                    key={n.id}
                    onClick={() => handleNotificationClick(n)}
                    className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-all ${
                      n.isRead ? "hover:bg-slate-800/40" : "bg-indigo-600/5 border-l-2 border-indigo-500 hover:bg-indigo-600/10"
                    }`}
                  >
                    <div className="flex-shrink-0 h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center text-base">
                      {getNotificationIcon(n.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h5 className="text-xs font-semibold text-slate-200 truncate">{n.title}</h5>
                      <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{n.message}</p>
                      <span className="text-[10px] text-slate-500 mt-1 block">{timeAgo(n.createdAt)}</span>
                    </div>
                    {!n.isRead && <div className="h-2 w-2 rounded-full bg-indigo-500 mt-1.5 flex-shrink-0" />}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Page Content */}
      <main className="flex-1 pt-6 pb-24 md:pb-6">
        <div className="w-full max-w-7xl mx-auto px-4">
          <Outlet context={{ profile, setProfile } satisfies LayoutContext} />
        </div>
      </main>

      {/* Main navigation on small screens */}
      <nav aria-label="Main" className="md:hidden fixed bottom-0 inset-x-0 z-40 flex justify-around border-t border-slate-800/80 bg-slate-950/90 backdrop-blur-md px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
        {links.map(link => <NavItem key={link.to} {...link} />)}
        <NavItem to="/profile" label="Profile" avatar={profile?.profileImage || profile1} />
      </nav>
    </div>
  );
}
