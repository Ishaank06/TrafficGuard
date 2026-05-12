import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/lib/api';
import { BarChart3 } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = ['#3b82f6', '#f59e0b', '#f97316', '#ef4444', '#10b981', '#8b5cf6', '#06b6d4'];

export default function AnalyticsPage() {
  const { data: byDateData } = useQuery({ queryKey: ['analytics', 'by-date-30'], queryFn: () => analyticsApi.incidentsByDate({ days: 30 }) });
  const { data: byZoneData } = useQuery({ queryKey: ['analytics', 'by-zone'], queryFn: () => analyticsApi.incidentsByZone() });
  const { data: bySeverityData } = useQuery({ queryKey: ['analytics', 'by-severity'], queryFn: () => analyticsApi.incidentsBySeverity() });
  const { data: byTypeData } = useQuery({ queryKey: ['analytics', 'by-type'], queryFn: () => analyticsApi.incidentsByType() });
  const { data: congestionData } = useQuery({ queryKey: ['analytics', 'congestion'], queryFn: () => analyticsApi.congestionTrend({ hours: 24 }) });

  const tooltipStyle = { backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#fff', fontSize: '12px' };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2"><BarChart3 className="w-5 h-5 text-blue-400" /> Analytics</h1>
        <p className="text-sm text-slate-500">Traffic and incident analysis</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Line - Incidents over time */}
        <div className="bg-[#161b22] border border-white/5 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Incidents Over Time (30 days)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={byDateData?.data || []}>
              <defs><linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} /><stop offset="95%" stopColor="#3b82f6" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} tickFormatter={(v) => v?.slice(5)} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="count" stroke="#3b82f6" fillOpacity={1} fill="url(#colorCount)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie - By severity */}
        <div className="bg-[#161b22] border border-white/5 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">By Severity</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={bySeverityData?.data || []} dataKey="count" nameKey="severity" cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} label={({ severity, count }) => `${severity}: ${count}`}>
                {(bySeverityData?.data || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Bar - By zone */}
        <div className="bg-[#161b22] border border-white/5 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">By Zone</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={byZoneData?.data || []} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis type="number" tick={{ fill: '#64748b', fontSize: 10 }} />
              <YAxis type="category" dataKey="zone" tick={{ fill: '#64748b', fontSize: 10 }} width={120} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="count" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Bar - By type */}
        <div className="bg-[#161b22] border border-white/5 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">By Incident Type</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={byTypeData?.data || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="type" tick={{ fill: '#64748b', fontSize: 10 }} tickFormatter={(v) => v?.replace('_', ' ')} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {(byTypeData?.data || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Congestion trend */}
      <div className="bg-[#161b22] border border-white/5 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Congestion Trend (24h)</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={congestionData?.data || []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="hour" tick={{ fill: '#64748b', fontSize: 10 }} tickFormatter={(v) => v?.slice(11, 16)} />
            <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend />
            <Line type="monotone" dataKey="avg_congestion" stroke="#f59e0b" strokeWidth={2} name="Avg Congestion" dot={false} />
            <Line type="monotone" dataKey="total_vehicles" stroke="#3b82f6" strokeWidth={2} name="Total Vehicles" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
