import { useQuery } from '@tanstack/react-query';
import { zoneApi, incidentApi } from '@/lib/api';
import { MapContainer, TileLayer, Polygon, Marker, Popup } from 'react-leaflet';
import { cn, congestionColor, severityColors } from '@/lib/utils';
import { Activity } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const severityIcon = (severity) => L.divIcon({
  className: 'custom-marker',
  html: `<div style="width:14px;height:14px;border-radius:50%;border:2px solid white;background:${
    { low: '#3b82f6', medium: '#f59e0b', high: '#f97316', critical: '#ef4444' }[severity]
  };box-shadow:0 0 8px ${
    { low: '#3b82f680', medium: '#f59e0b80', high: '#f9731680', critical: '#ef444480' }[severity]
  }"></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

export default function MapPage() {
  const { data: zonesData } = useQuery({
    queryKey: ['zones'],
    queryFn: () => zoneApi.list(),
    refetchInterval: 30000,
  });

  const { data: incidentsData } = useQuery({
    queryKey: ['incidents', 'map'],
    queryFn: () => incidentApi.list({ status: 'open', per_page: 100 }),
    refetchInterval: 15000,
  });

  const zones = zonesData?.data || [];
  const incidents = incidentsData?.data || [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Live Traffic Map</h1>
          <p className="text-sm text-slate-500">Real-time zone congestion and incident markers</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-green-500" /><span className="text-xs text-slate-400">Low</span></div>
          <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-yellow-500" /><span className="text-xs text-slate-400">Medium</span></div>
          <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-orange-500" /><span className="text-xs text-slate-400">High</span></div>
          <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-red-500" /><span className="text-xs text-slate-400">Critical</span></div>
        </div>
      </div>

      <div className="bg-[#161b22] border border-white/5 rounded-xl overflow-hidden" style={{ height: 'calc(100vh - 200px)' }}>
        <MapContainer center={[40.7549, -73.9840]} zoom={13} className="h-full w-full" style={{ background: '#0d1117' }}>
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          />
          {zones.map((zone) => (
            <Polygon
              key={zone.id}
              positions={zone.polygon_coordinates?.map((c) => [c.lat, c.lng]) || []}
              pathOptions={{
                color: congestionColor(zone.congestion_level),
                fillColor: congestionColor(zone.congestion_level),
                fillOpacity: 0.2,
                weight: 2,
              }}
            >
              <Popup>
                <div className="text-sm">
                  <p className="font-bold">{zone.name}</p>
                  <p>Congestion: {zone.congestion_level}%</p>
                  <p>Vehicles: {zone.vehicle_count}</p>
                </div>
              </Popup>
            </Polygon>
          ))}
          {incidents.map((inc) => (
            <Marker key={inc.id} position={[inc.latitude, inc.longitude]} icon={severityIcon(inc.severity)}>
              <Popup>
                <div className="text-sm min-w-[180px]">
                  <p className="font-bold">{inc.title}</p>
                  <p className="text-gray-600">{inc.type} · {inc.severity}</p>
                  <p className="text-gray-500 text-xs mt-1">{inc.address}</p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Zone Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {zones.map((zone) => (
          <div key={zone.id} className="bg-[#161b22] border border-white/5 rounded-xl p-4 hover:border-white/10 transition-colors">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4" style={{ color: congestionColor(zone.congestion_level) }} />
              <span className="text-xs font-medium text-white truncate">{zone.name}</span>
            </div>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-lg font-bold text-white">{zone.congestion_level}%</p>
                <p className="text-[10px] text-slate-500">{zone.vehicle_count} vehicles</p>
              </div>
              <div className="h-8 w-16">
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all" style={{ width: `${zone.congestion_level}%`, backgroundColor: congestionColor(zone.congestion_level) }} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
