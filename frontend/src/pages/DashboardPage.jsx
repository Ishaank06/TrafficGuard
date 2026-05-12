import { useQuery } from '@tanstack/react-query';
import { dashboardApi, analyticsApi, incidentApi } from '@/lib/api';
import { AlertTriangle, Bell, Activity, Truck, TrendingUp, MapPin, Clock, Zap } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { cn, severityColors, statusColors, timeAgo } from '@/lib/utils';

const COLORS = ['#3b82f6', '#f59e0b', '#f97316', '#ef4444'];

function KPICard({ title, value, icon: Icon, color, subtitle }) {
  return (
    <div className="bg-[#161b22] border border-white/5 rounded-xl p-5 hover:border-white/10 transition-colors group">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-bold text-white mt-1">{value ?? '—'}</p>
          {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
        </div>
        <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', color)}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardApi.getStats(),
    refetchInterval: 15000,
  });

  const { data: byDateData } = useQuery({
    queryKey: ['analytics', 'by-date'],
    queryFn: () => analyticsApi.incidentsByDate({ days: 14 }),
  });

  const { data: bySeverityData } = useQuery({
    queryKey: ['analytics', 'by-severity'],
    queryFn: () => analyticsApi.incidentsBySeverity(),
  });

  const { data: byZoneData } = useQuery({
    queryKey: ['analytics', 'by-zone'],
    queryFn: () => analyticsApi.incidentsByZone(),
  });

  const { data: recentIncidents } = useQuery({
    queryKey: ['incidents', 'recent'],
    queryFn: () => incidentApi.list({ per_page: 5, sort_by: 'created_at', sort_dir: 'desc' }),
  });

  const d = stats?.data || {};
  const incidents = recentIncidents?.data || [];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 skeleton rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="h-72 skeleton rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Dashboard</h1>
          <p className="text-sm text-slate-500">Real-time traffic overview</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          Live
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Incidents Today" value={d.total_incidents_today} icon={AlertTriangle}
          color="bg-red-500/10 text-red-400" subtitle={`${d.open_incidents} open`} />
        <KPICard title="Active Alerts" value={d.active_alerts} icon={Bell}
          color="bg-yellow-500/10 text-yellow-400" subtitle={`${d.critical_incidents} critical`} />
        <KPICard title="Avg Congestion" value={`${d.avg_congestion}%`} icon={Activity}
          color="bg-blue-500/10 text-blue-400" subtitle={`${d.total_zones} zones monitored`} />
        <KPICard title="Dispatched Units" value={d.dispatched_units} icon={Truck}
          color="bg-green-500/10 text-green-400" subtitle={`${d.available_units} available`} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Incidents Over Time */}
        <div className="bg-[#161b22] border border-white/5 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-400" /> Incidents (Last 14 Days)
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={byDateData?.data || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={(v) => v?.slice(5)} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
              <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6', r: 3 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* By Severity */}
        <div className="bg-[#161b22] border border-white/5 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Zap className="w-4 h-4 text-yellow-400" /> By Severity
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={bySeverityData?.data || []} dataKey="count" nameKey="severity" cx="50%" cy="50%"
                innerRadius={55} outerRadius={85} paddingAngle={4}>
                {(bySeverityData?.data || []).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 mt-2">
            {(bySeverityData?.data || []).map((item, i) => (
              <div key={item.severity} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                <span className="text-xs text-slate-400 capitalize">{item.severity}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Second Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* By Zone */}
        <div className="lg:col-span-2 bg-[#161b22] border border-white/5 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-green-400" /> Incidents by Zone
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byZoneData?.data || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="zone" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
              <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Incidents */}
        <div className="bg-[#161b22] border border-white/5 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-purple-400" /> Recent Incidents
          </h3>
          <div className="space-y-3">
            {incidents.map((inc) => (
              <div key={inc.id} className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer">
                <div className={cn('w-2 h-2 rounded-full mt-1.5 flex-shrink-0', severityColors[inc.severity]?.dot)} />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-white truncate">{inc.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={cn('text-[10px] px-1.5 py-0.5 rounded-full', statusColors[inc.status]?.bg, statusColors[inc.status]?.text)}>{inc.status}</span>
                    <span className="text-[10px] text-slate-600">{timeAgo(inc.created_at)}</span>
                  </div>
                </div>
              </div>
            ))}
            {incidents.length === 0 && <p className="text-sm text-slate-500 text-center py-4">No recent incidents</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
