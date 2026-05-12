<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Vehicle extends Model
{
    protected $fillable = [
        'incident_id', 'plate_number', 'make', 'model',
        'color', 'type', 'damage_description', 'towed',
    ];

    protected $casts = [
        'towed' => 'boolean',
    ];

    public function incident()
    {
        return $this->belongsTo(Incident::class);
    }
}
