<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TenantResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'city' => $this->city,
            'state' => $this->state,
            'country' => $this->country,
            'timezone' => $this->timezone,
            'logo' => $this->logo,
            'settings' => $this->settings,
            'is_active' => $this->is_active,
            'users_count' => $this->whenCounted('users'),
            'incidents_count' => $this->whenCounted('incidents'),
            'created_at' => $this->created_at,
        ];
    }
}
