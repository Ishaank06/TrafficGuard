<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DispatchOrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'tenant_id' => $this->tenant_id,
            'incident_id' => $this->incident_id,
            'priority' => $this->priority,
            'status' => $this->status,
            'notes' => $this->notes,
            'incident' => new IncidentResource($this->whenLoaded('incident')),
            'dispatch_unit' => new DispatchUnitResource($this->whenLoaded('dispatchUnit')),
            'dispatcher' => new UserResource($this->whenLoaded('dispatcher')),
            'dispatched_at' => $this->dispatched_at,
            'arrived_at' => $this->arrived_at,
            'completed_at' => $this->completed_at,
            'created_at' => $this->created_at,
        ];
    }
}
