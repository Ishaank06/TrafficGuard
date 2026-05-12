<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class VehicleResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'incident_id' => $this->incident_id,
            'plate_number' => $this->plate_number,
            'make' => $this->make,
            'model' => $this->model,
            'color' => $this->color,
            'type' => $this->type,
            'damage_description' => $this->damage_description,
            'towed' => $this->towed,
        ];
    }
}
