<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TrafficZoneResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'tenant_id' => $this->tenant_id,
            'name' => $this->name,
            'code' => $this->code,
            'polygon_coordinates' => $this->polygon_coordinates,
            'congestion_level' => $this->congestion_level,
            'vehicle_count' => $this->vehicle_count,
            'speed_limit' => $this->speed_limit,
            'status' => $this->status,
            'description' => $this->description,
            'incidents_count' => $this->whenCounted('incidents'),
            'latest_reading' => new ZoneReadingResource($this->whenLoaded('latestReading')),
            'created_at' => $this->created_at,
        ];
    }
}
