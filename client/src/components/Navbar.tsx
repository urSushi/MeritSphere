import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api/index.js';
import { Notification } from '../types/index.js';
import { ThemeToggle } from './ThemeToggle.js';
import {
  GraduationCap,
  Search,
  Scale,
  Globe2,
  LayoutDashboard,
  FileText,
  Building2,
  ShieldAlert,
  Bell,
  LogOut
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    if (user) {
      api.meta.getNotifications()
        .then(setNotifications)
        .catch(console.error);
    }
  }, [user, location.pathname]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleMarkNotificationRead = async (id: string, link?: string | null) => {
    await api.meta.markRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    if (link) {
      setShowNotifications(false);
      navigate(link);
    }
  };

  return (
    <header className="sticky top-2 sm:top-3 z-[60] px-2 sm:px-4 lg:px-6 max-w-7xl mx-auto w-full transition-all duration-300">
      <div className="bg-[#F8FAFC]/95 dark:bg-[#101827]/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-800/90 rounded-2xl shadow-sm dark:shadow-md px-3.5 sm:px-5 py-2 transition-all duration-300">
        <div className="flex items-center justify-between min-h-[56px] sm:min-h-[60px] gap-2">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform flex-shrink-0">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-base sm:text-lg font-black tracking-tight text-[#0A192F] dark:text-white whitespace-nowrap">
                MeritSphere
              </span>
              <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold bg-white dark:bg-slate-800 text-[#0A192F] dark:text-slate-300 rounded-md border border-slate-200 dark:border-slate-700 whitespace-nowrap">
                Portal
              </span>
            </div>
          </Link>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-1.5 flex-shrink-0">
            <Link
              to="/scholarships"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs lg:text-sm font-semibold transition-colors whitespace-nowrap flex-shrink-0 ${
                location.pathname === '/scholarships'
                  ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 font-bold border border-slate-200 dark:border-slate-700 shadow-2xs'
                  : 'text-[#0A192F] dark:text-slate-300 hover:text-blue-600 dark:hover:text-white hover:bg-white/70 dark:hover:bg-slate-800/60'
              }`}
            >
              <Search className="w-4 h-4 flex-shrink-0" />
              <span className="whitespace-nowrap">Scholarships</span>
            </Link>

            <Link
              to="/compare"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs lg:text-sm font-semibold transition-colors whitespace-nowrap flex-shrink-0 ${
                location.pathname === '/compare'
                  ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 font-bold border border-slate-200 dark:border-slate-700 shadow-2xs'
                  : 'text-[#0A192F] dark:text-slate-300 hover:text-blue-600 dark:hover:text-white hover:bg-white/70 dark:hover:bg-slate-800/60'
              }`}
            >
              <Scale className="w-4 h-4 flex-shrink-0" />
              <span className="whitespace-nowrap">Compare</span>
            </Link>

            <Link
              to="/destinations"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs lg:text-sm font-semibold transition-colors whitespace-nowrap flex-shrink-0 ${
                location.pathname === '/destinations'
                  ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 font-bold border border-slate-200 dark:border-slate-700 shadow-2xs'
                  : 'text-[#0A192F] dark:text-slate-300 hover:text-blue-600 dark:hover:text-white hover:bg-white/70 dark:hover:bg-slate-800/60'
              }`}
            >
              <Globe2 className="w-4 h-4 flex-shrink-0" />
              <span className="whitespace-nowrap">Destinations</span>
            </Link>

            {/* Role-specific Nav links */}
            {user?.role === 'STUDENT' && (
              <>
                <Link
                  to="/dashboard"
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs lg:text-sm font-semibold transition-colors whitespace-nowrap flex-shrink-0 ${
                    location.pathname === '/dashboard'
                      ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 font-bold border border-slate-200 dark:border-slate-700 shadow-2xs'
                      : 'text-[#0A192F] dark:text-slate-300 hover:text-blue-600 dark:hover:text-white hover:bg-white/70 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4 flex-shrink-0" />
                  <span className="whitespace-nowrap">Dashboard</span>
                </Link>
                <Link
                  to="/documents"
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs lg:text-sm font-semibold transition-colors whitespace-nowrap flex-shrink-0 ${
                    location.pathname === '/documents'
                      ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 font-bold border border-slate-200 dark:border-slate-700 shadow-2xs'
                      : 'text-[#0A192F] dark:text-slate-300 hover:text-blue-600 dark:hover:text-white hover:bg-white/70 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <FileText className="w-4 h-4 flex-shrink-0" />
                  <span className="whitespace-nowrap">Vault</span>
                </Link>
              </>
            )}

            {user?.role === 'PROVIDER' && (
              <Link
                to="/provider"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs lg:text-sm font-semibold transition-colors whitespace-nowrap flex-shrink-0 ${
                  location.pathname === '/provider'
                    ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 font-bold border border-slate-200 dark:border-slate-700 shadow-2xs'
                    : 'text-[#0A192F] dark:text-slate-300 hover:text-blue-600 dark:hover:text-white hover:bg-white/70 dark:hover:bg-slate-800/60'
                }`}
              >
                <Building2 className="w-4 h-4 flex-shrink-0" />
                <span className="whitespace-nowrap">Provider</span>
              </Link>
            )}

            {user?.role === 'ADMIN' && (
              <Link
                to="/admin"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs lg:text-sm font-semibold transition-colors whitespace-nowrap flex-shrink-0 ${
                  location.pathname === '/admin'
                    ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 font-bold border border-slate-200 dark:border-slate-700 shadow-2xs'
                    : 'text-[#0A192F] dark:text-slate-300 hover:text-blue-600 dark:hover:text-white hover:bg-white/70 dark:hover:bg-slate-800/60'
                }`}
              >
                <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                <span className="whitespace-nowrap">Admin</span>
              </Link>
            )}
          </nav>

          {/* Right items: Theme Toggle, Notifications, Auth */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Theme Toggle (Light / Dark) */}
            <ThemeToggle />

            {/* Notification Bell (Logged-in only) */}
            {user && (
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2 text-[#0A192F] dark:text-slate-300 hover:text-blue-600 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800 rounded-xl relative transition-colors"
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#F8FAFC] dark:bg-[#161E2E] rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50">
                    <div className="px-4 py-3 bg-white dark:bg-[#101827] border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                      <span className="text-sm font-bold text-[#0A192F] dark:text-white">Notifications</span>
                      {unreadCount > 0 && (
                        <button
                          onClick={async () => {
                            await api.meta.markAllRead();
                            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
                          }}
                          className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold transition-colors"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-200/80 dark:divide-slate-800">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-slate-500 dark:text-slate-500 text-xs">
                          No notifications yet
                        </div>
                      ) : (
                        notifications.map(n => (
                          <div
                            key={n.id}
                            onClick={() => handleMarkNotificationRead(n.id, n.link)}
                            className={`p-3.5 hover:bg-white dark:hover:bg-slate-800/60 cursor-pointer transition-colors ${
                              !n.isRead ? 'bg-blue-50/70 dark:bg-blue-950/20' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-bold text-[#0A192F] dark:text-white">{n.title}</span>
                              {!n.isRead && (
                                <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1"></span>
                              )}
                            </div>
                            <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 line-clamp-2">{n.message}</p>
                            <span className="text-[10px] text-slate-500 dark:text-slate-500 mt-1.5 block">
                              {new Date(n.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* User Account / Auth section */}
            {user ? (
              /* Inline profile pill strictly contained inside navbar */
              <div className="flex items-center gap-2 sm:gap-2.5 px-2.5 sm:px-3 py-1 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 h-10 flex-shrink-0 shadow-2xs">
                <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                  {user.name.charAt(0)}
                </div>
                <div className="hidden sm:block text-left leading-tight">
                  <div className="text-xs font-bold text-[#0A192F] dark:text-slate-100 truncate max-w-[100px] lg:max-w-[120px]">
                    {user.name}
                  </div>
                  <div className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                    {user.role}
                  </div>
                </div>
                <button
                  onClick={logout}
                  className="p-1 text-slate-400 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 rounded-md transition-colors ml-0.5"
                  title="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Link
                  to="/login"
                  className="px-3 py-1.5 text-xs font-bold text-[#0A192F] dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-3 sm:px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors whitespace-nowrap"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
