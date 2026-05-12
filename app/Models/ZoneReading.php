<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ZoneReading extends Model
{
    protected $fillable = [
        'traffic_zone_id', 'congestion_level', 'vehicle_count',
        'average_speed', 'recorded_at',
    ];

    protected $casts = [
        'recorded_at' => 'datetime',
    ];

    public function trafficZone()
    {
        return $this->belongsTo(TrafficZone::class);
    }
}
