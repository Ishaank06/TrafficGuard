<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ZoneReadingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'traffic_zone_id' => $this->traffic_zone_id,
            'congestion_level' => $this->congestion_level,
            'vehicle_count' => $this->vehicle_count,
            'average_speed' => $this->average_speed,
            'recorded_at' => $this->recorded_at,
        ];
    }
}
