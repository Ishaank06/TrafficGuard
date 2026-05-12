import { useQuery } from '@tanstack/react-query';
import { zoneApi } from '@/lib/api';
import { cn, congestionColor } from '@/lib/utils';
import { MapPin, Activity } from 'lucide-react';

export default function ZonesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['zones'],
    queryFn: () => zoneApi.list(),
  });

  const zones = data?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2"><MapPin className="w-5 h-5 text-blue-400" /> Traffic Zones</h1>
        <p className="text-sm text-slate-500">{zones.length} zones managed</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <div key={i} className="h-40 skeleton rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {zones.map((zone) => (
            <div key={zone.id} className="bg-[#161b22] border border-white/5 rounded-xl p-5 hover:border-white/10 transition-all group">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: congestionColor(zone.congestion_level) }} />
                  <h3 className="text-sm font-semibold text-white">{zone.name}</h3>
                </div>
                <span className="text-xs text-slate-500 font-mono">{zone.code}</span>
              </div>
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-500">Congestion</span>
                    <span className="font-medium" style={{ color: congestionColor(zone.congestion_level) }}>{zone.congestion_level}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${zone.congestion_level}%`, backgroundColor: congestionColor(zone.congestion_level) }} />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 bg-white/5 rounded-lg">
                    <p className="text-sm font-bold text-white">{zone.vehicle_count}</p>
                    <p className="text-[10px] text-slate-500">Vehicles</p>
                  </div>
                  <div className="p-2 bg-white/5 rounded-lg">
                    <p className="text-sm font-bold text-white">{zone.speed_limit || '—'}</p>
                    <p className="text-[10px] text-slate-500">Speed Limit</p>
                  </div>
                  <div className="p-2 bg-white/5 rounded-lg">
                    <p className="text-sm font-bold text-white">{zone.incidents_count ?? 0}</p>
                    <p className="text-[10px] text-slate-500">Incidents</p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-white/5">
                  <span className={cn('text-[10px] px-2 py-0.5 rounded-full capitalize',
                    zone.status === 'active' ? 'bg-green-500/10 text-green-400' : 'bg-gray-500/10 text-gray-400'
                  )}>{zone.status}</span>
                  {zone.description && <span className="text-[10px] text-slate-600 truncate ml-2 max-w-[150px]">{zone.description}</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
