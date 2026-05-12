import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { useQuery } from '@tanstack/react-query';
import { alertApi, authApi } from '@/lib/api';
import { Bell, Sun, Moon, LogOut, User, Menu } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Topbar() {
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme, toggleSidebar } = useUIStore();
  const navigate = useNavigate();
  const [showProfile, setShowProfile] = useState(false);
  const [showAlerts, setShowAlerts] = useState(false);
  const profileRef = useRef(null);
  const alertRef = useRef(null);

  const { data: alertsData } = useQuery({
    queryKey: ['alerts', { status: 'active' }],
    queryFn: () => alertApi.list({ status: 'active', per_page: 5 }),
    refetchInterval: 30000,
    enabled: !!user,
  });

  const activeAlerts = alertsData?.data || [];

  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false);
      if (alertRef.current && !alertRef.current.contains(e.target)) setShowAlerts(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    try { await authApi.logout(); } catch {}
    logout();
    navigate('/login');
  };

  return (
    <header className="h-16 bg-[#0d1117] border-b border-white/5 flex items-center justify-between px-6 sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <button onClick={toggleSidebar} className="lg:hidden text-slate-400 hover:text-white">
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-sm font-semibold text-white">Welcome back, {user?.name?.split(' ')[0]}</h2>
          <p className="text-xs text-slate-500">{user?.roles?.[0]?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Alerts */}
        <div className="relative" ref={alertRef}>
          <button
            onClick={() => setShowAlerts(!showAlerts)}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/5 transition-colors relative"
          >
            <Bell className="w-4 h-4" />
            {activeAlerts.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            )}
          </button>
          {showAlerts && (
            <div className="absolute right-0 top-12 w-80 bg-[#161b22] border border-white/10 rounded-xl shadow-2xl overflow-hidden">
              <div className="p-3 border-b border-white/5">
                <h3 className="text-sm font-semibold text-white">Notifications</h3>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {activeAlerts.length > 0 ? activeAlerts.map((a) => (
                  <div key={a.id} className="p-3 border-b border-white/5 hover:bg-white/5 cursor-pointer">
                    <p className="text-xs font-medium text-white">{a.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{a.message}</p>
                  </div>
                )) : (
                  <div className="p-6 text-center text-sm text-slate-500">No active alerts</div>
                )}
              </div>
              <div className="p-2 border-t border-white/5">
                <button
                  onClick={() => { setShowAlerts(false); navigate('/alerts'); }}
                  className="w-full text-xs text-blue-400 hover:text-blue-300 py-1.5"
                >
                  View all alerts
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setShowProfile(!showProfile)}
            className="flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-lg hover:bg-white/5 transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <span className="text-[11px] font-bold text-white">
                {user?.name?.charAt(0).toUpperCase()}
              </span>
            </div>
          </button>
          {showProfile && (
            <div className="absolute right-0 top-12 w-56 bg-[#161b22] border border-white/10 rounded-xl shadow-2xl overflow-hidden">
              <div className="p-3 border-b border-white/5">
                <p className="text-sm font-medium text-white">{user?.name}</p>
                <p className="text-xs text-slate-500">{user?.email}</p>
              </div>
              <div className="p-1">
                <button
                  onClick={() => { setShowProfile(false); navigate('/settings'); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-white/5 rounded-lg"
                >
                  <User className="w-4 h-4" /> Profile
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/5 rounded-lg"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
