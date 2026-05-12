<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Incident;
use App\Models\TrafficZone;
use App\Models\DispatchUnit;
use App\Models\Alert;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    use ApiResponse;

    public function dashboard(Request $request)
    {
        $tenantId = $request->user()->tenant_id;
        $today = now()->startOfDay();

        $data = [
            'total_incidents_today' => Incident::where('tenant_id', $tenantId)->whereDate('created_at', $today)->count(),
            'total_incidents' => Incident::where('tenant_id', $tenantId)->count(),
            'open_incidents' => Incident::where('tenant_id', $tenantId)->where('status', 'open')->count(),
            'in_progress_incidents' => Incident::where('tenant_id', $tenantId)->where('status', 'in_progress')->count(),
            'critical_incidents' => Incident::where('tenant_id', $tenantId)->where('severity', 'critical')->where('status', '!=', 'closed')->count(),
            'active_alerts' => Alert::where('tenant_id', $tenantId)->where('status', 'active')->count(),
            'avg_congestion' => round(TrafficZone::where('tenant_id', $tenantId)->avg('congestion_level') ?? 0, 1),
            'dispatched_units' => DispatchUnit::where('tenant_id', $tenantId)->where('status', 'dispatched')->count(),
            'available_units' => DispatchUnit::where('tenant_id', $tenantId)->where('status', 'available')->count(),
            'total_zones' => TrafficZone::where('tenant_id', $tenantId)->count(),
        ];

        return $this->success($data, 'Dashboard stats');
    }

    public function incidentsByDate(Request $request)
    {
        $tenantId = $request->user()->tenant_id;
        $days = $request->get('days', 30);

        $data = Incident::where('tenant_id', $tenantId)
            ->where('created_at', '>=', now()->subDays($days))
            ->select(DB::raw('DATE(created_at) as date'), DB::raw('COUNT(*) as count'))
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        return $this->success($data, 'Incidents by date');
    }

    public function incidentsByZone(Request $request)
    {
        $tenantId = $request->user()->tenant_id;

        $data = Incident::where('incidents.tenant_id', $tenantId)
            ->join('traffic_zones', 'incidents.traffic_zone_id', '=', 'traffic_zones.id')
            ->select('traffic_zones.name as zone', DB::raw('COUNT(*) as count'))
            ->groupBy('traffic_zones.name')
            ->orderByDesc('count')
            ->get();

        return $this->success($data, 'Incidents by zone');
    }

    public function incidentsBySeverity(Request $request)
    {
        $tenantId = $request->user()->tenant_id;

        $data = Incident::where('tenant_id', $tenantId)
            ->select('severity', DB::raw('COUNT(*) as count'))
            ->groupBy('severity')
            ->get();

        return $this->success($data, 'Incidents by severity');
    }

    public function incidentsByType(Request $request)
    {
        $tenantId = $request->user()->tenant_id;

        $data = Incident::where('tenant_id', $tenantId)
            ->select('type', DB::raw('COUNT(*) as count'))
            ->groupBy('type')
            ->orderByDesc('count')
            ->get();

        return $this->success($data, 'Incidents by type');
    }

    public function congestionTrend(Request $request)
    {
        $tenantId = $request->user()->tenant_id;
        $hours = $request->get('hours', 24);

        $data = DB::table('zone_readings')
            ->join('traffic_zones', 'zone_readings.traffic_zone_id', '=', 'traffic_zones.id')
            ->where('traffic_zones.tenant_id', $tenantId)
            ->where('zone_readings.recorded_at', '>=', now()->subHours($hours))
            ->select(
                DB::raw('DATE_FORMAT(zone_readings.recorded_at, "%Y-%m-%d %H:00") as hour'),
                DB::raw('AVG(zone_readings.congestion_level) as avg_congestion'),
                DB::raw('SUM(zone_readings.vehicle_count) as total_vehicles')
            )
            ->groupBy('hour')
            ->orderBy('hour')
            ->get();

        return $this->success($data, 'Congestion trend');
    }
}
