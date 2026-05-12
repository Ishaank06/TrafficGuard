import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { incidentApi } from '@/lib/api';
import { useParams, useNavigate } from 'react-router-dom';
import { cn, severityColors, statusColors, formatDateTime } from '@/lib/utils';
import { ArrowLeft, MapPin, Clock, User, Car, AlertTriangle } from 'lucide-react';

export default function IncidentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['incident', id],
    queryFn: () => incidentApi.get(id),
  });

  const updateMutation = useMutation({
    mutationFn: (data) => incidentApi.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['incident', id] }),
  });

  const inc = data?.data;

  if (isLoading) return <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="h-32 skeleton rounded-xl" />)}</div>;
  if (!inc) return <div className="text-center py-20 text-slate-500">Incident not found</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <button onClick={() => navigate('/incidents')} className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to incidents
      </button>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">{inc.title}</h1>
          <div className="flex items-center gap-3 mt-2">
            <span className={cn('text-xs px-2 py-1 rounded-full capitalize', severityColors[inc.severity]?.bg, severityColors[inc.severity]?.text)}>{inc.severity}</span>
            <span className={cn('text-xs px-2 py-1 rounded-full', statusColors[inc.status]?.bg, statusColors[inc.status]?.text)}>{inc.status?.replace('_', ' ')}</span>
            <span className="text-xs text-slate-500 capitalize">{inc.type?.replace('_', ' ')}</span>
          </div>
        </div>
        <div className="flex gap-2">
          {inc.status === 'open' && (
            <button onClick={() => updateMutation.mutate({ status: 'in_progress' })}
              className="h-8 px-3 bg-yellow-600/20 text-yellow-400 text-xs font-medium rounded-lg hover:bg-yellow-600/30">
              Start Investigation
            </button>
          )}
          {inc.status === 'in_progress' && (
            <button onClick={() => updateMutation.mutate({ status: 'resolved' })}
              className="h-8 px-3 bg-green-600/20 text-green-400 text-xs font-medium rounded-lg hover:bg-green-600/30">
              Mark Resolved
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Details */}
        <div className="bg-[#161b22] border border-white/5 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-white">Details</h3>
          <p className="text-sm text-slate-400 leading-relaxed">{inc.description}</p>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2 text-slate-400"><MapPin className="w-4 h-4" /><span>{inc.address || 'N/A'}</span></div>
            <div className="flex items-center gap-2 text-slate-400"><Clock className="w-4 h-4" /><span>{formatDateTime(inc.created_at)}</span></div>
            <div className="flex items-center gap-2 text-slate-400"><User className="w-4 h-4" /><span>{inc.reporter?.name || 'Unknown'}</span></div>
            <div className="flex items-center gap-2 text-slate-400"><Car className="w-4 h-4" /><span>{inc.vehicles_involved} vehicle(s)</span></div>
            <div className="flex items-center gap-2 text-slate-400"><AlertTriangle className="w-4 h-4" /><span>{inc.casualties} casualt{inc.casualties !== 1 ? 'ies' : 'y'}</span></div>
          </div>
          {inc.assigned_officer && (
            <div className="pt-3 border-t border-white/5">
              <p className="text-xs text-slate-500 mb-1">Assigned Officer</p>
              <p className="text-sm text-white">{inc.assigned_officer.name}</p>
            </div>
          )}
        </div>

        {/* Vehicles */}
        <div className="bg-[#161b22] border border-white/5 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-3">Vehicles Involved</h3>
          {inc.vehicles?.length > 0 ? (
            <div className="space-y-2">
              {inc.vehicles.map((v) => (
                <div key={v.id} className="p-3 bg-white/5 rounded-lg text-sm">
                  <p className="text-white font-medium">{v.make} {v.model} — {v.color}</p>
                  <p className="text-xs text-slate-500">Plate: {v.plate_number} · Type: {v.type}{v.towed ? ' · Towed' : ''}</p>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-slate-500">No vehicle data</p>}

          {inc.witness_info && (
            <div className="mt-4 pt-3 border-t border-white/5">
              <p className="text-xs text-slate-500 mb-1">Witness Information</p>
              <p className="text-sm text-slate-400">{inc.witness_info}</p>
            </div>
          )}
        </div>
      </div>

      {/* Coordinates */}
      <div className="bg-[#161b22] border border-white/5 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-white mb-2">Location Coordinates</h3>
        <p className="text-sm text-slate-400">Lat: {inc.latitude}, Lng: {inc.longitude}</p>
      </div>
    </div>
  );
}
