<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\TrafficZoneResource;
use App\Models\TrafficZone;
use App\Models\ZoneReading;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class TrafficZoneController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        $zones = TrafficZone::with('latestReading')
            ->withCount('incidents')
            ->where('tenant_id', $request->user()->tenant_id)
            ->orderBy('name')
            ->get();

        return $this->success(
            TrafficZoneResource::collection($zones),
            'Traffic zones retrieved'
        );
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'required|string|unique:traffic_zones,code',
            'polygon_coordinates' => 'required|array',
            'polygon_coordinates.*.lat' => 'required|numeric',
            'polygon_coordinates.*.lng' => 'required|numeric',
            'speed_limit' => 'nullable|integer|min:0',
            'description' => 'nullable|string',
        ]);

        $validated['tenant_id'] = $request->user()->tenant_id;

        $zone = TrafficZone::create($validated);

        return $this->success(
            new TrafficZoneResource($zone),
            'Traffic zone created',
            201
        );
    }

    public function show(Request $request, TrafficZone $trafficZone)
    {
        if ($trafficZone->tenant_id !== $request->user()->tenant_id) {
            return $this->error('Unauthorized', 403);
        }

        $trafficZone->load(['latestReading', 'incidents' => fn($q) => $q->latest()->limit(10)]);
        $trafficZone->loadCount('incidents');

        return $this->success(
            new TrafficZoneResource($trafficZone),
            'Traffic zone details'
        );
    }

    public function update(Request $request, TrafficZone $trafficZone)
    {
        if ($trafficZone->tenant_id !== $request->user()->tenant_id) {
            return $this->error('Unauthorized', 403);
        }

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'polygon_coordinates' => 'sometimes|array',
            'speed_limit' => 'nullable|integer|min:0',
            'status' => 'sometimes|in:active,inactive,maintenance',
            'congestion_level' => 'sometimes|integer|between:0,100',
            'vehicle_count' => 'sometimes|integer|min:0',
            'description' => 'nullable|string',
        ]);

        $trafficZone->update($validated);

        return $this->success(
            new TrafficZoneResource($trafficZone),
            'Traffic zone updated'
        );
    }

    public function destroy(Request $request, TrafficZone $trafficZone)
    {
        if ($trafficZone->tenant_id !== $request->user()->tenant_id) {
            return $this->error('Unauthorized', 403);
        }

        $trafficZone->delete();

        return $this->success(null, 'Traffic zone deleted');
    }

    public function readings(Request $request, TrafficZone $trafficZone)
    {
        $readings = $trafficZone->readings()
            ->orderBy('recorded_at', 'desc')
            ->limit($request->get('limit', 100))
            ->get();

        return $this->success($readings, 'Zone readings retrieved');
    }
}
