<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class IncidentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'tenant_id' => $this->tenant_id,
            'title' => $this->title,
            'description' => $this->description,
            'severity' => $this->severity,
            'status' => $this->status,
            'type' => $this->type,
            'latitude' => (float) $this->latitude,
            'longitude' => (float) $this->longitude,
            'address' => $this->address,
            'vehicles_involved' => $this->vehicles_involved,
            'casualties' => $this->casualties,
            'witness_info' => $this->witness_info,
            'reporter' => new UserResource($this->whenLoaded('reporter')),
            'assigned_officer' => new UserResource($this->whenLoaded('assignedOfficer')),
            'traffic_zone' => new TrafficZoneResource($this->whenLoaded('trafficZone')),
            'photos' => IncidentPhotoResource::collection($this->whenLoaded('photos')),
            'vehicles' => VehicleResource::collection($this->whenLoaded('vehicles')),
            'dispatch_orders' => DispatchOrderResource::collection($this->whenLoaded('dispatchOrders')),
            'resolved_at' => $this->resolved_at,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
