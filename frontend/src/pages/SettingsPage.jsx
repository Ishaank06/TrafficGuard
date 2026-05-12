import { useAuthStore } from '@/stores/authStore';
import { Settings } from 'lucide-react';

export default function SettingsPage() {
  const { user } = useAuthStore();

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2"><Settings className="w-5 h-5 text-blue-400" /> Settings</h1>
        <p className="text-sm text-slate-500">Account and tenant settings</p>
      </div>

      <div className="bg-[#161b22] border border-white/5 rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-semibold text-white">Profile</h3>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xl font-bold text-white">
            {user?.name?.charAt(0)}
          </div>
          <div>
            <p className="text-white font-medium">{user?.name}</p>
            <p className="text-sm text-slate-500">{user?.email}</p>
            <p className="text-xs text-slate-600 capitalize">{user?.roles?.[0]?.replace('_', ' ')}</p>
          </div>
        </div>
      </div>

      <div className="bg-[#161b22] border border-white/5 rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-semibold text-white">Tenant</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><p className="text-xs text-slate-500">Organization</p><p className="text-white">{user?.tenant?.name || 'N/A'}</p></div>
          <div><p className="text-xs text-slate-500">City</p><p className="text-white">{user?.tenant?.city || 'N/A'}</p></div>
          <div><p className="text-xs text-slate-500">Timezone</p><p className="text-white">{user?.tenant?.timezone || 'UTC'}</p></div>
          <div><p className="text-xs text-slate-500">Tenant ID</p><p className="text-white font-mono">{user?.tenant_id || 'N/A'}</p></div>
        </div>
      </div>

      <div className="bg-[#161b22] border border-white/5 rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-semibold text-white">Preferences</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white">Email Notifications</p>
              <p className="text-xs text-slate-500">Receive email alerts for critical incidents</p>
            </div>
            <div className="w-10 h-6 bg-blue-600 rounded-full flex items-center p-0.5 cursor-pointer">
              <div className="w-5 h-5 bg-white rounded-full ml-auto" />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white">SMS Alerts</p>
              <p className="text-xs text-slate-500">Get SMS for dispatch updates</p>
            </div>
            <div className="w-10 h-6 bg-white/10 rounded-full flex items-center p-0.5 cursor-pointer">
              <div className="w-5 h-5 bg-slate-400 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
