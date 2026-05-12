<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AlertResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'tenant_id' => $this->tenant_id,
            'title' => $this->title,
            'message' => $this->message,
            'type' => $this->type,
            'channel' => $this->channel,
            'status' => $this->status,
            'incident' => new IncidentResource($this->whenLoaded('incident')),
            'creator' => new UserResource($this->whenLoaded('creator')),
            'expires_at' => $this->expires_at,
            'created_at' => $this->created_at,
        ];
    }
}
