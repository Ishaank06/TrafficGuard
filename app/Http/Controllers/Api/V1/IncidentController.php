<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\IncidentResource;
use App\Models\Incident;
use App\Models\IncidentPhoto;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class IncidentController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        $query = Incident::with(['reporter', 'assignedOfficer', 'trafficZone', 'photos'])
            ->where('tenant_id', $request->user()->tenant_id);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }
        if ($request->filled('severity')) {
            $query->where('severity', $request->severity);
        }
        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }
        if ($request->filled('zone_id')) {
            $query->where('traffic_zone_id', $request->zone_id);
        }
        if ($request->filled('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('title', 'like', "%{$request->search}%")
                  ->orWhere('description', 'like', "%{$request->search}%")
                  ->orWhere('address', 'like', "%{$request->search}%");
            });
        }
        if ($request->filled('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }
        if ($request->filled('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        $sortBy = $request->get('sort_by', 'created_at');
        $sortDir = $request->get('sort_dir', 'desc');
        $query->orderBy($sortBy, $sortDir);

        $incidents = $query->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'message' => 'Incidents retrieved',
            'data' => IncidentResource::collection($incidents->items()),
            'meta' => [
                'current_page' => $incidents->currentPage(),
                'last_page' => $incidents->lastPage(),
                'per_page' => $incidents->perPage(),
                'total' => $incidents->total(),
            ],
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'severity' => 'required|in:low,medium,high,critical',
            'type' => 'required|in:accident,breakdown,road_block,signal_failure,construction,flooding,other',
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'address' => 'nullable|string|max:500',
            'traffic_zone_id' => 'nullable|exists:traffic_zones,id',
            'assigned_officer_id' => 'nullable|exists:users,id',
            'vehicles_involved' => 'nullable|integer|min:0',
            'casualties' => 'nullable|integer|min:0',
            'witness_info' => 'nullable|string',
            'photos' => 'nullable|array',
            'photos.*' => 'image|max:5120',
        ]);

        $validated['tenant_id'] = $request->user()->tenant_id;
        $validated['reported_by'] = $request->user()->id;

        $incident = Incident::create($validated);

        if ($request->hasFile('photos')) {
            foreach ($request->file('photos') as $photo) {
                $path = $photo->store('incident-photos', 'public');
                IncidentPhoto::create([
                    'incident_id' => $incident->id,
                    'path' => $path,
                    'filename' => $photo->getClientOriginalName(),
                    'mime_type' => $photo->getMimeType(),
                    'size' => $photo->getSize(),
                ]);
            }
        }

        $incident->load(['reporter', 'assignedOfficer', 'trafficZone', 'photos']);

        return $this->success(
            new IncidentResource($incident),
            'Incident created successfully',
            201
        );
    }

    public function show(Request $request, Incident $incident)
    {
        if ($incident->tenant_id !== $request->user()->tenant_id) {
            return $this->error('Unauthorized', 403);
        }

        $incident->load(['reporter', 'assignedOfficer', 'trafficZone', 'photos', 'vehicles', 'dispatchOrders.dispatchUnit']);

        return $this->success(new IncidentResource($incident), 'Incident details');
    }

    public function update(Request $request, Incident $incident)
    {
        if ($incident->tenant_id !== $request->user()->tenant_id) {
            return $this->error('Unauthorized', 403);
        }

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'severity' => 'sometimes|in:low,medium,high,critical',
            'status' => 'sometimes|in:open,in_progress,resolved,closed',
            'type' => 'sometimes|in:accident,breakdown,road_block,signal_failure,construction,flooding,other',
            'latitude' => 'sometimes|numeric|between:-90,90',
            'longitude' => 'sometimes|numeric|between:-180,180',
            'address' => 'nullable|string|max:500',
            'assigned_officer_id' => 'nullable|exists:users,id',
            'vehicles_involved' => 'nullable|integer|min:0',
            'casualties' => 'nullable|integer|min:0',
            'witness_info' => 'nullable|string',
        ]);

        if (isset($validated['status']) && $validated['status'] === 'resolved') {
            $validated['resolved_at'] = now();
        }

        $incident->update($validated);

        $incident->load(['reporter', 'assignedOfficer', 'trafficZone', 'photos']);

        return $this->success(new IncidentResource($incident), 'Incident updated');
    }

    public function destroy(Request $request, Incident $incident)
    {
        if ($incident->tenant_id !== $request->user()->tenant_id) {
            return $this->error('Unauthorized', 403);
        }

        $incident->delete();

        return $this->success(null, 'Incident deleted');
    }
}
