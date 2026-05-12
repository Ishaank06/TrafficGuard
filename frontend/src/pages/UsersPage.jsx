import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi } from '@/lib/api';
import { Users, Plus, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

const roleColors = {
  super_admin: 'bg-purple-500/10 text-purple-400',
  city_admin: 'bg-blue-500/10 text-blue-400',
  traffic_officer: 'bg-green-500/10 text-green-400',
  public_user: 'bg-gray-500/10 text-gray-400',
};

export default function UsersPage() {
  const queryClient = useQueryClient();
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'traffic_officer' });

  const { data, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => userApi.list({ per_page: 50 }),
  });

  const createMutation = useMutation({
    mutationFn: (d) => userApi.create(d),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['users'] }); setShowNew(false); setForm({ name: '', email: '', password: '', role: 'traffic_officer' }); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => userApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  });

  const users = data?.data || [];
  const inputClass = "w-full h-9 px-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2"><Users className="w-5 h-5 text-blue-400" /> User Management</h1>
          <p className="text-sm text-slate-500">{users.length} users</p>
        </div>
        <button onClick={() => setShowNew(!showNew)} className="flex items-center gap-2 h-9 px-4 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg">
          <Plus className="w-4 h-4" /> Add User
        </button>
      </div>

      {showNew && (
        <div className="bg-[#161b22] border border-white/5 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-white">Create User</h3>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs text-slate-400 mb-1">Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} /></div>
            <div><label className="block text-xs text-slate-400 mb-1">Email</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} /></div>
            <div><label className="block text-xs text-slate-400 mb-1">Password</label><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputClass} /></div>
            <div><label className="block text-xs text-slate-400 mb-1">Role</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={inputClass + ' appearance-none cursor-pointer'}>
                <option value="traffic_officer">Traffic Officer</option>
                <option value="city_admin">City Admin</option>
                <option value="public_user">Public User</option>
              </select>
            </div>
          </div>
          <button onClick={() => createMutation.mutate(form)} disabled={createMutation.isPending} className="h-9 px-4 bg-green-600 text-white text-sm rounded-lg disabled:opacity-50">Create</button>
        </div>
      )}

      <div className="bg-[#161b22] border border-white/5 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-white/5">
            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase">Name</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase">Email</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase">Role</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase">Status</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase">Actions</th>
          </tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                <td className="px-4 py-3 text-white font-medium">{u.name}</td>
                <td className="px-4 py-3 text-slate-400">{u.email}</td>
                <td className="px-4 py-3"><span className={cn('text-[10px] px-2 py-0.5 rounded-full capitalize', roleColors[u.roles?.[0]] || roleColors.public_user)}>{u.roles?.[0]?.replace('_', ' ')}</span></td>
                <td className="px-4 py-3"><span className={cn('text-[10px] px-2 py-0.5 rounded-full', u.is_active ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400')}>{u.is_active ? 'Active' : 'Inactive'}</span></td>
                <td className="px-4 py-3">
                  <button onClick={() => deleteMutation.mutate(u.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-slate-400 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
