import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { incidentApi } from '@/lib/api';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cn, severityColors, statusColors, formatDateTime } from '@/lib/utils';
import { Search, Filter, Plus, ChevronLeft, ChevronRight, Eye, Trash2 } from 'lucide-react';

export default function IncidentsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [params, setParams] = useState({ page: 1, per_page: 10, search: '', status: '', severity: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['incidents', params],
    queryFn: () => incidentApi.list(params),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => incidentApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['incidents'] }),
  });

  const incidents = data?.data || [];
  const meta = data?.meta || {};

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Incidents</h1>
          <p className="text-sm text-slate-500">{meta.total || 0} total incidents</p>
        </div>
        <button onClick={() => navigate('/incidents/new')}
          className="flex items-center gap-2 h-9 px-4 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors">
          <Plus className="w-4 h-4" /> Report Incident
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input value={params.search} onChange={(e) => setParams({ ...params, search: e.target.value, page: 1 })}
            className="w-full h-9 pl-9 pr-4 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            placeholder="Search incidents..." />
        </div>
        <select value={params.status} onChange={(e) => setParams({ ...params, status: e.target.value, page: 1 })}
          className="h-9 px-3 rounded-lg bg-white/5 border border-white/10 text-sm text-white focus:outline-none appearance-none cursor-pointer">
          <option value="">All Status</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
        <select value={params.severity} onChange={(e) => setParams({ ...params, severity: e.target.value, page: 1 })}
          className="h-9 px-3 rounded-lg bg-white/5 border border-white/10 text-sm text-white focus:outline-none appearance-none cursor-pointer">
          <option value="">All Severity</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-[#161b22] border border-white/5 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase">Title</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase">Type</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase">Severity</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase">Status</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase">Location</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase">Date</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? [...Array(5)].map((_, i) => (
                <tr key={i} className="border-b border-white/5">
                  {[...Array(7)].map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 skeleton w-24" /></td>)}
                </tr>
              )) : incidents.map((inc) => (
                <tr key={inc.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-white truncate max-w-[200px]">{inc.title}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-400 capitalize">{inc.type?.replace('_', ' ')}</td>
                  <td className="px-4 py-3">
                    <span className={cn('text-xs px-2 py-1 rounded-full capitalize', severityColors[inc.severity]?.bg, severityColors[inc.severity]?.text)}>{inc.severity}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn('text-xs px-2 py-1 rounded-full', statusColors[inc.status]?.bg, statusColors[inc.status]?.text)}>{inc.status?.replace('_', ' ')}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-400 truncate max-w-[150px]">{inc.address || 'N/A'}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{formatDateTime(inc.created_at)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => navigate(`/incidents/${inc.id}`)} className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button onClick={() => deleteMutation.mutate(inc.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-slate-400 hover:text-red-400">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-white/5">
          <p className="text-xs text-slate-500">
            Page {meta.current_page || 1} of {meta.last_page || 1} · {meta.total || 0} results
          </p>
          <div className="flex gap-1">
            <button disabled={meta.current_page <= 1} onClick={() => setParams({ ...params, page: params.page - 1 })}
              className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 disabled:opacity-30">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button disabled={meta.current_page >= meta.last_page} onClick={() => setParams({ ...params, page: params.page + 1 })}
              className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 disabled:opacity-30">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
