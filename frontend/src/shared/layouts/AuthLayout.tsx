import React, { useEffect, useState } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { Compass, Search, House, Bell, User, LogOut, Users, X } from "lucide-react";
import axios from "axios";
import { useSearch } from "../context/SearchContext";
import profile1 from "../../imgs/profile1.jpg";

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  avatar?: string;
}

export default function AuthLayout() {
  const { searchTerm, setSearchTerm } = useSearch();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [currentProfile, setCurrentProfile] = useState<any>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: "1",
      type: "like",
      title: "New Like",
      message: "Sarah Jenkins liked your post about Tailwind v4",
      timestamp: "5m ago",
      isRead: false
    },
    {
      id: "2",
      type: "connection",
      title: "Connection Request",
      message: "Alex Rivera sent you a connection request",
      timestamp: "1h ago",
      isRead: false
    },
    {
      id: "3",
      type: "comment",
      title: "New Comment",
      message: "Marcus Chen commented on your education history",
      timestamp: "3h ago",
      isRead: true
    }
  ]);

  const navigate = useNavigate();
  const location = useLocation();

  const unreadCount = notifications.filter(n => !n.isRead).length;

  useEffect(() => {
    const storedUser = localStorage.getItem("currentUser");
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
  }, []);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        const res = await axios.get("http://localhost:3000/api/users/profile", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setCurrentProfile(res.data.user);
      } catch (err) {
        console.error("Error fetching profile in AuthLayout:", err);
      }
    };
    fetchProfile();
  }, []);

  const onLogout = () => {
    localStorage.removeItem("currentUser");
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const handleNotificationClick = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "like": return "❤️";
      case "comment": return "💬";
      case "connection": return "🤝";
      default: return "🔔";
    }
  };

  return (
    <div className="min-h-screen bg-[#070913] text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30">
      {/* Navbar Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md">
        <div className="container-fluid max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          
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
                className="w-full bg-slate-900/80 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 text-slate-200 placeholder-slate-500 transition-all"
              />
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex items-center gap-1 md:gap-4">
            <Link
              to="/home"
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all no-underline ${
                location.pathname === "/home" 
                  ? "bg-indigo-600/10 text-indigo-400" 
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
              }`}
            >
              <House className="h-4 w-4" />
              <span className="hidden sm:inline">Home</span>
            </Link>

            <Link
              to="/network"
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all no-underline ${
                location.pathname === "/network" 
                  ? "bg-indigo-600/10 text-indigo-400" 
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
              }`}
            >
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Network</span>
            </Link>

            {/* Notifications Toggle */}
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className={`relative flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                showNotifications 
                  ? "bg-indigo-600/10 text-indigo-400" 
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
              }`}
            >
              <Bell className="h-4 w-4" />
              <span className="hidden sm:inline">Notifications</span>
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 sm:top-1 sm:right-2 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white ring-2 ring-slate-950">
                  {unreadCount}
                </span>
              )}
            </button>

            <Link
              to="/profile"
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all no-underline ${
                location.pathname === "/profile" 
                  ? "bg-indigo-600/10 text-indigo-400" 
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
              }`}
            >
              <img
                src={currentProfile?.profileImage || profile1}
                alt="Avatar"
                className="h-5 w-5 rounded-full object-cover border border-slate-700"
              />
              <span className="hidden sm:inline">Profile</span>
            </Link>

            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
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
                    onClick={() => handleNotificationClick(n.id)}
                    className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-all ${
                      n.isRead ? "hover:bg-slate-800/40" : "bg-indigo-600/5 border-l-2 border-indigo-500 hover:bg-indigo-600/10"
                    }`}
                  >
                    <div className="flex-shrink-0 h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center text-base">
                      {n.avatar ? <img src={n.avatar} alt="" className="h-full w-full rounded-full object-cover" /> : getNotificationIcon(n.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h5 className="text-xs font-semibold text-slate-200 truncate">{n.title}</h5>
                      <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{n.message}</p>
                      <span className="text-[10px] text-slate-500 mt-1 block">{n.timestamp}</span>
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
      <main className="flex-1 py-6">
        <div className="container-fluid max-w-7xl mx-auto px-4">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
